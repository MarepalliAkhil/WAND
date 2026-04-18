import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "./Home.css";

function Home() {
  const navigate = useNavigate();
  const [greeting, setGreeting] = useState("Greetings, young wizard...");

  useEffect(() => {
    const hours = new Date().getHours();
    if (hours < 12) setGreeting("Good Morning, apprentice. The sun rises over the tower.");
    else if (hours < 17) setGreeting("Good Afternoon, mage. The mana is strong today.");
    else setGreeting("Good Evening, archmage. The stars whisper ancient secrets.");
  }, []);

  return (
    <div className="home-container">
      <motion.div 
        className="branding-section"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      >
        <img src="/wand_logo.png" alt="W.A.N.D. Logo" className="home-logo" />
        <h1 className="magical-title gold-glow">W.A.N.D.</h1>
        <p className="subtitle" style={{ fontStyle: 'italic' }}>{greeting}</p>
        <div style={{ fontSize: '0.7rem', opacity: 0.5, letterSpacing: '3px', marginTop: '15px', textTransform: 'uppercase' }}>
            — The Grand Sorcerer —
        </div>
      </motion.div>

      <motion.div 
        className="home-buttons-group"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 1 }}
      >
        <button className="magical-btn primary" onClick={() => navigate("/spellbook")}>
          <span className="btn-icon">📜</span> Enter Spell Book
        </button>

        <button className="magical-btn secondary" onClick={() => navigate("/voice-mode")}>
          <span className="btn-icon">🎙️</span> Voice Mode
        </button>

        <button className="magical-btn outline" onClick={() => navigate("/contact")}>
          <span className="btn-icon">✉️</span> Contact Us
        </button>
      </motion.div>

      <footer className="home-footer">
        <p>WAND is built by <span className="highlight">BrightLord Organization</span>.</p>
      </footer>
    </div>
  );
}

export default Home;
