import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { fetchSpells } from "../services/api";
import { spellService } from "../services/spellService";
import { interpretAndExecute } from "../utils/EffectEngine";
import "./VoiceMode.css";

function VoiceMode() {
  const navigate = useNavigate();
  const [listening, setListening] = useState(false);
  const [responding, setResponding] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isFading, setIsFading] = useState(false);
  const [error, setError] = useState("");
  const [matching, setMatching] = useState(false);
  
  const audioContextRef = useRef(null);
  const recognitionRef = useRef(null);
  const fadeTimeoutRef = useRef(null);
  const spellsRef = useRef([]);
  const aliasesRef = useRef(new Map()); // Map of alias -> name
  const listeningRef = useRef(false);

  const playSound = (freq, type = 'sine', duration = 0.3) => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {}
  };

  const updateListening = useCallback((newState) => {
    setListening(newState);
    listeningRef.current = newState;
  }, []);

  const fadeTranscript = useCallback(() => {
    if (fadeTimeoutRef.current) clearTimeout(fadeTimeoutRef.current);
    fadeTimeoutRef.current = setTimeout(() => {
      setIsFading(true);
      setTimeout(() => {
        setTranscript("");
        setIsFading(false);
      }, 2000);
    }, 3000);
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && listeningRef.current) {
      updateListening(false);
      recognitionRef.current.stop();
      setTranscript("");
    }
  }, [updateListening]);

  const handleSpellCast = useCallback(async (spokenText) => {
    const text = spokenText.toLowerCase().trim();
    if (!text) return;
    setResponding(true);
    
    let matchedSpell = null;

    // Phase 1: High-Level Intent Parsing (Dynamic Parameter Extraction)
    const isYouTube = text.includes(" youtube") || text.includes(" youtbe");
    const isSummoning = text.startsWith("play ") || text.startsWith("search ");
    
    if (isSummoning && isYouTube) {
        let query = text.replace("play ", "").replace("on youtube", "").replace("in youtube", "").replace("youtube", "").trim();
        
        if (query) {
            setMatching(true);
            playSound(880, 'triangle', 0.5); // Recognition chime
            setTranscript(`Summoning "${query}" from the archives...`);
            
            try {
                const response = await fetch(`${import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api"}/youtube`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ query })
                });
                const data = await response.json();
                if (data.video_id) {
                    interpretAndExecute("open_youtube_play", data.video_id);
                    fadeTranscript();
                } else {
                    setError(data.error || "Video not found");
                }
            } catch (err) {
                setError("Connection Disturbance: Could not reach the archives.");
            }
            
            setMatching(false);
            setResponding(false);
            return;
        }
    }

    if (text.startsWith("open ") || text.startsWith("alohomora ")) {
        matchedSpell = spokenText.trim();
    } else {
        // Phase 2: Ultimate Exact Match (Highest Priority)
        matchedSpell = spellsRef.current.find(s => s.toLowerCase() === text);

        // Phase 3: Exact Alias Match
        if (!matchedSpell) {
            for (const [alias, name] of aliasesRef.current.entries()) {
                if (alias === text) {
                    matchedSpell = name;
                    break;
                }
            }
        }

        // Phase 4: Canonical Name Inclusion (e.g., "Lumos Maxima" matched by "Lumos Maxima")
        if (!matchedSpell) {
            matchedSpell = spellsRef.current.find(s => text.includes(s.toLowerCase()));
        }

        // Phase 5: Bi-directional Alias Intelligence (Fuzzy)
        if (!matchedSpell) {
            for (const [alias, name] of aliasesRef.current.entries()) {
                if (text.includes(alias) || alias.includes(text)) {
                    matchedSpell = name;
                    break;
                }
            }
        }
        
        // Phase 6: Extreme Fallback (Fuzzy Name containment)
        if (!matchedSpell && !isYouTube) {
            matchedSpell = spellsRef.current.find(s => s.toLowerCase().includes(text));
        }
    }

    if (matchedSpell) {
      setMatching(true);
      playSound(880, 'triangle', 0.5); // Recognition chime
      console.log(`[Arcane Match] Spoken: "${text}" | Matched: "${matchedSpell}"`);
      const result = await spellService.castSpell(matchedSpell);
      
      if (result) {
        interpretAndExecute(result.action || result.description, result);
        fadeTranscript();
        
        // Handle explicit system termination commands
        const action = result.description || result.action;
        if (action === "voice_stop") {
            stopListening();
            setTranscript("Vision fades... Shadows fall.");
            setTimeout(() => navigate("/home"), 2500);
        }
      }
      setMatching(false);
    } else {
      console.warn("Unrecognized incantation:", text);
    }
    
    setTimeout(() => setResponding(false), 2000);
  }, [fadeTranscript, stopListening, navigate]);

  useEffect(() => {
    const loadSpells = async () => {
      try {
        const data = await fetchSpells();
        spellsRef.current = data.map(s => s.name.toLowerCase());
        
        const aliasMap = new Map();
        data.forEach(s => {
            if (s.aliases) {
                s.aliases.split(',').forEach(a => {
                    aliasMap.set(a.trim().toLowerCase(), s.name);
                });
            }
        });
        aliasesRef.current = aliasMap;
      } catch (err) {
        console.error("Failed to load scrolls:", err);
      }
    };
    loadSpells();

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("The Arcane Voice API is restricted to Chrome browsers.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = async (event) => {
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const currentText = (finalTranscript || interimTranscript).trim();
      if (currentText) {
        setTranscript(currentText);
        setIsFading(false);
        if (fadeTimeoutRef.current) clearTimeout(fadeTimeoutRef.current);
      }

      if (finalTranscript) {
        handleSpellCast(finalTranscript);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        setError("Microphone access denied. The spirits are silent.");
        updateListening(false);
      }
    };

    recognition.onend = () => {
      if (listeningRef.current) {
        try {
           recognition.start();
        } catch (e) {}
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [handleSpellCast, updateListening]);

  const toggleListening = () => {
    if (listeningRef.current) {
        stopListening();
        setTranscript("Vision fades...");
        fadeTranscript();
        playSound(220, 'sawtooth', 0.3); // Deactivation sound
    } else {
        if (recognitionRef.current) {
            setError("");
            updateListening(true);
            recognitionRef.current.start();
            playSound(440, 'sine', 0.5); // Activation sound
        }
    }
  };

  return (
    <div className="voice-mode-page">
      <div className="voice-header">
        <h1 className="voice-title">W.A.N.D. Core</h1>
        <p className="voice-status">
          {listening ? "The spirits are listening..." : "Tap the orb to awaken the magic"}
        </p>
      </div>

      <div className={`orb-container ${listening ? 'orb-listening' : ''} ${responding || matching ? 'orb-responding' : ''}`} onClick={toggleListening}>
        <motion.div 
            className="orb-aura"
            animate={listening ? { scale: [1, 1.3, 1], opacity: [0.2, 0.5, 0.2] } : { scale: 1, opacity: 0.1 }}
            transition={{ duration: 3, repeat: Infinity }}
        />
        
        {/* Animated Ripple Effects */}
        <AnimatePresence>
            {listening && (
                <motion.div 
                    className="orb-ripple"
                    initial={{ scale: 1, opacity: 0.8 }}
                    animate={{ scale: 2.5, opacity: 0 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                />
            )}
        </AnimatePresence>

        <motion.div 
            className="orb-base"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            animate={responding || matching ? { 
                scale: [1, 1.1, 1],
                boxShadow: [
                    "0 0 50px rgba(168, 85, 247, 0.5)", 
                    "0 0 120px rgba(255, 215, 0, 0.8)", 
                    "0 0 50px rgba(168, 85, 247, 0.5)"
                ] 
            } : listening ? {
                scale: [1, 1.05, 1],
                boxShadow: ["0 0 40px rgba(168, 85, 247, 0.3)", "0 0 60px rgba(168, 85, 247, 0.6)", "0 0 40px rgba(168, 85, 247, 0.3)"]
            } : { scale: 0.9, opacity: 0.6 }}
            transition={{ duration: matching ? 0.3 : 2, repeat: Infinity }}
        />
        
        <AnimatePresence>
            {(listening || matching) && (
                <>
                    <motion.div 
                        className="orb-rings"
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1.8, opacity: 0.2 }}
                        exit={{ scale: 2.2, opacity: 0 }}
                        transition={{ duration: 2.5, repeat: Infinity }}
                    />
                    <motion.div 
                        className="orb-rings"
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1.4, opacity: 0.15 }}
                        exit={{ scale: 2, opacity: 0 }}
                        transition={{ duration: 2.5, repeat: Infinity, delay: 0.8 }}
                    />
                </>
            )}
        </AnimatePresence>
      </div>

      <div className="transcript-container">
        <h3 className={`transcript-text ${isFading ? 'transcript-fading' : ''}`}>
          {transcript || (listening ? "Speak your spell..." : "")}
        </h3>
      </div>

      {error && <div className="glass-card" style={{ color: '#ff4444', marginTop: '1rem', zIndex: 100 }}>{error}</div>}

      <div className="voice-footer">
        <span className="instruction-hint">Speak your spell...</span>
        <button 
            className={`btn-activate-magic ${listening ? 'active' : ''}`}
            onClick={toggleListening}
        >
            {listening ? "Banish Voice Magic" : "Activate Voice Magic"}
        </button>
      </div>
    </div>
  );
}

export default VoiceMode;
