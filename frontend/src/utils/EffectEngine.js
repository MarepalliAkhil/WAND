import { ParticleEffects } from "../effects/ParticleEffects";
import { ShaderEffects } from "../effects/ShaderEffects";
import { PhysicsEffects } from "../effects/PhysicsEffects";
import { BaseEffect } from "../effects/BaseEffect";
import { executeSpell } from '../services/api';
import { gsap } from 'gsap';
import '../styles/Spectronum.css';

const particleFx = new ParticleEffects();
const shaderFx = new ShaderEffects();
const physicsFx = new PhysicsEffects();

const isMobile = () => /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

// ── Spell Mapping Layer ─────────────────────────────────────────────────────
const SPELL_MAP = {
  // Volume Controls
  "increase volume": "volume_inc",
  "sonorus": "volume_inc",
  "decrease volume": "volume_dec",
  "quietus": "volume_dec",
  "volume maximum": "volume_max",
  "sonorus maxima": "volume_max",
  "volume minimum": "volume_min",
  "silentium": "volume_min",
  "silencio": "volume_min",

  // Brightness Controls
  "lumos maxima": "brightness_max",
  "lumos minima": "brightness_min",
  "maximum brightness": "brightness_max",
  "minimum brightness": "brightness_min",

  // System Controls
  "lock screen": "lock_screen",
  "petrificus totalus": "lock_screen",

  // App Controls
  "youtube": "open_youtube",
  "accio youtube": "open_youtube",
  "google": "open_google",
  "accio google": "open_google",
  "spotify": "open_spotify",
  "accio spotify": "open_spotify"
};

export const EffectEngine = {
  activeEffect: null,
  effectTimeout: null,

  screenShake(intensity = 10, duration = 0.5) {
      gsap.fromTo(".app, .book-section", {
          x: () => (Math.random() - 0.5) * intensity,
          y: () => (Math.random() - 0.5) * intensity
      }, {
          x: 0,
          y: 0,
          duration: 0.1,
          repeat: Math.floor(duration / 0.1),
          ease: "none"
      });
  },

  showToast(message, type = "info") {
    window.dispatchEvent(new CustomEvent('magicMessage', { 
        detail: { text: message, type: type } 
    }));
  },

  execute(rawAction, param = null) {
    // 1. Normalization
    const input = typeof rawAction === 'string' ? rawAction.toLowerCase().trim() : "";
    
    // 2. Mapping Lookup (Dual Spell System)
    const action = SPELL_MAP[input] || rawAction;
    
    console.log(`[MAGICAL LOG] Executing: "${input}" -> Action: ${action}`, param ? `| Param: ${param}` : "");

    // 3. YouTube Special Logic
    if (input.startsWith("play ") && input.includes(" youtube")) {
        const query = input.replace("play ", "").split("in youtube")[0].split("youtube")[0].trim();
        this.playYouTube(query);
        return;
    }

    // 4. Effect Safety (Prevention of Stacking)
    if (action.startsWith("fx_")) {
        // If it's the SAME effect, don't return. Just stop and restart it for visual feedback.
        // Unless it's already running and user is clicking rapidly - we can throttle.
        this.stopActiveEffects();
        this.activeEffect = action;
        
        // 5. Strict 7-Second Duration
        this.effectTimeout = setTimeout(() => {
            this.stopActiveEffects();
        }, 7000);
    }

    switch (action) {
      // ── Utility Spells ──────────────────────────────────────────────────────
      case "health_check": this.greetUser(param || "System is stable."); break;
      case "greet_user": this.greetUser(param); break;
      case "view_history": this.viewHistory(); break;

      // ── Light & Display Spells ──────────────────────────────────────────────
      case "brightness_max": this.showToast("Lumos Maxima: Light peaks."); break;
      case "brightness_min": this.showToast("Lumos Minima: Shadows deepen."); break;
      case "brightness_set": this.showToast(`Lumos: Light tuned to ${param}%.`); break;
      case "voice_stop": this.nox(); break;

      // ── System Control Spells ───────────────────────────────────────────────
      case "volume_max": this.showToast("Sonorus Maxima: Maximum Resonance."); break;
      case "volume_min": this.showToast("Silencio: The system falls silent."); break;
      case "volume_inc": this.showToast("Sonorus: Resonance increasing."); break;
      case "volume_dec": this.showToast("Quietus: Resonance descending."); break;
      case "lock_screen": this.lockScreen(); break;

      // ── Web & Application ───────────────────────────────────────────────────
      case "open_youtube": this.openUrl("https://www.youtube.com"); break;
      case "open_google": this.openUrl("https://www.google.com"); break;
      case "open_spotify": this.openUrl("https://open.spotify.com"); break;
      case "play_music": this.greetUser(param); break;
      case "pause_music": this.greetUser(param); break;
      case "next_track": this.greetUser(param); break;
      case "prev_track": this.greetUser(param); break;
      case "open_web_portal": this.openWebPortal(param); break;
      case "open_youtube_play": 
        if (param) this.playYouTube(param);
        else this.openUrl("https://www.youtube.com");
        break;
      case "close_app": this.showToast("Finite Appare: Banishing active app."); break;
      case "minimize_app": this.showToast("Minima: Obscuring focus."); break;

      // ── Special Effects (Strict Life Cycling) ────────────────────────────────
      case "fx_snow": particleFx.snow(); break;
      case "fx_rain": particleFx.rain(); break;
      case "fx_stardust": particleFx.stardust(); break;
      case "fx_crackers": particleFx.crackers(); break;
      case "fx_ember": particleFx.emberEffect(); break;
      case "fx_fog": shaderFx.fogEffect(); break;
      case "fx_aurora": shaderFx.auroraGlow(); break;
      case "fx_glass": physicsFx.glassBreak(); break;
      case "fx_water": physicsFx.waterSplash(); break;
      case "fx_thunder": this.thunderStrike(); break;

      // ── Harry Potter Special Effects ────────────────────────────────────────
      case "fx_hp_lumos": shaderFx.lumosBurst(); break;
      case "fx_hp_nox": this.nox(); break;
      case "fx_hp_expelliarmus": 
          this.screenShake(15, 0.4);
          shaderFx.expelliarmusBeam(); 
          break;
      case "fx_hp_accio": 
          this.screenShake(5, 0.3);
          shaderFx.accioVortex(); 
          this.accioPull(); 
          break;
      case "fx_hp_protego": shaderFx.protegoShield(); break;
      case "fx_hp_alohomora": 
          shaderFx.alohomoraRitual(); 
          break;
      case "fx_hp_incendio": particleFx.incendio(); break;
      case "fx_hp_aguamenti": particleFx.aguamenti(); break;
      case "fx_hp_expecto_patronum": 
          shaderFx.patronumWave(); 
          particleFx.expectoPatronum(); 
          break;
      case "fx_hp_finite": this.finite(); break;

      default:
        console.warn(`[ARCANE WARNING] Spell not implemented: ${action}`);
        if (action && action.length > 2) {
            this.showToast(`The archives do not recognize "${action}". Try again.`, "error");
        }
    }
  },

  stopActiveEffects() {
    if (this.effectTimeout) {
        clearTimeout(this.effectTimeout);
        this.effectTimeout = null;
    }
    this.activeEffect = null;
    BaseEffect.clearAll();
    particleFx.clear();
    shaderFx.stop();
  },

  nox() {
    this.stopActiveEffects();
    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: black; opacity: 0; z-index: 20000;
        pointer-events: none; transition: opacity 1.5s ease;
    `;
    document.body.appendChild(overlay);
    setTimeout(() => overlay.style.opacity = '0.9', 50);
    this.showToast("Nox: The world fades to black.");
    setTimeout(() => {
        overlay.style.opacity = '0';
        setTimeout(() => overlay.remove(), 1500);
    }, 3000);
  },

  thunderStrike() {
    const flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:white;z-index:9999999;pointer-events:none;opacity:0;';
    document.body.appendChild(flash);
    const strike = () => {
        flash.style.opacity = '0.8';
        setTimeout(() => { flash.style.opacity = '0'; setTimeout(() => { flash.style.opacity='0.6'; setTimeout(()=>flash.style.opacity='0', 50)}, 100)}, 50);
    };
    strike();
    setTimeout(strike, 400);
    setTimeout(() => flash.remove(), 1000);
    this.showToast("Thunderstrike: The heavens roar.");
  },

  openUrl(url) {
    this.showToast("Summoning portal...");
    window.open(url, '_blank');
  },

  lockScreen() {
    this.showToast("Colloportus: Locking the gates.");
  },

  accioPull() {
      this.showToast("Accio: Summoning focus.");
      gsap.to(".voice-mode-page, .orb-container, .navbar, .book-section", {
          scale: 1.05,
          duration: 0.5,
          yoyo: true,
          repeat: 1,
          ease: "power2.inOut",
          overwrite: "auto"
      });
  },

  alohomoraUnlock() {
      this.showToast("Alohomora: Unlocking secrets.");
      const rune = document.createElement('img');
      rune.src = '/assets/magic/magic_rune.png';
      rune.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) scale(0);width:300px;z-index:999999;opacity:0;pointer-events:none;transition:all 1.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);';
      document.body.appendChild(rune);
      setTimeout(() => {
          rune.style.transform = 'translate(-50%,-50%) scale(1.5) rotate(720deg)';
          rune.style.opacity = '1';
          setTimeout(() => {
              rune.style.opacity = '0';
              rune.style.transform = 'translate(-50%,-50%) scale(3) rotate(1440deg)';
              setTimeout(() => rune.remove(), 1200);
          }, 2500);
      }, 50);
  },

  finite() {
      this.showToast("Finite Incantatem: Dispelling magic.");
      BaseEffect.clearAll();
      particleFx.clear();
      shaderFx.stop();
  },

  async playYouTube(query) {
      if (!query) return;
      this.showToast(`Summoning "${query}" from the musical archives...`);
      this.grandSorcererSpeak(`Of course. Summoning the resonance of ${query} into the mirror.`);
      try {
          const apiBase = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api";
          const response = await fetch(`${apiBase}/youtube`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ query })
          });
          const data = await response.json();
          if (data.video_id) {
              this.summonMirror(data.video_id);
          } else {
              this.showToast("Arcane Failure: Video not found in the archives.", "error");
          }
      } catch (err) {
          this.showToast("Connection Disturbance: Could not reach the archives.", "error");
      }
  },

  summonMirror(videoId, title = "Magical Resonance") {
    // Remove existing mirror if any
    const existing = document.getElementById('magical-mirror-portal');
    if (existing) existing.remove();

    const container = document.createElement('div');
    container.id = 'magical-mirror-portal';
    container.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0,0,0,0.85); z-index: 30000;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        backdrop-filter: blur(8px); animation: magicFadeIn 0.8s ease-out;
    `;

    const mirrorFrame = document.createElement('div');
    mirrorFrame.style.cssText = `
        width: 80%; max-width: 800px; aspect-ratio: 16/9;
        border: 12px solid #b08d57; border-radius: 20px;
        box-shadow: 0 0 50px rgba(176, 141, 87, 0.5), inset 0 0 20px rgba(0,0,0,0.5);
        background: #000; overflow: hidden; position: relative;
    `;

    const iframe = document.createElement('iframe');
    iframe.id = 'player';
    iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1`;
    iframe.style.cssText = 'width: 100%; height: 100%; border: none;';
    iframe.allow = 'autoplay; encrypted-media;';

    const header = document.createElement('div');
    header.style.cssText = 'color: #ffd700; margin-bottom: 20px; font-family: "Cinzel", serif; text-align: center;';
    header.innerHTML = `<h2 style="margin:0; font-size: 1.5rem;">The Mirror of Erised</h2><p style="margin:5px 0 0; opacity: 0.8; font-size: 0.9rem;">${title}</p>`;

    const closeBtn = document.createElement('button');
    closeBtn.innerText = 'Finite Incantatem (Close)';
    closeBtn.style.cssText = `
        margin-top: 30px; padding: 12px 24px; background: #6c3fa0; border: 2px solid #b07aff;
        color: white; border-radius: 50px; cursor: pointer; font-family: "Cinzel", serif;
        box-shadow: 0 0 15px rgba(108, 63, 160, 0.5); font-weight: bold;
    `;
    closeBtn.onclick = () => {
        container.style.opacity = '0';
        setTimeout(() => container.remove(), 500);
    };

    container.appendChild(header);
    container.appendChild(mirrorFrame);
    mirrorFrame.appendChild(iframe);
    container.appendChild(closeBtn);
    document.body.appendChild(container);

    // Add animation style if not exists
    if (!document.getElementById('magic-mirror-styles')) {
        const style = document.createElement('style');
        style.id = 'magic-mirror-styles';
        style.innerHTML = `
            @keyframes magicFadeIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
        `;
        document.head.appendChild(style);
    }
  },

  grandSorcererSpeak(message) {
      if (!isMobile() && window.speechSynthesis) {
          window.speechSynthesis.cancel();
          const speech = new SpeechSynthesisUtterance(message);
          // Set to a more "Grand Sorcerer" tone if possible (Deep/Slow)
          speech.rate = 0.9;
          speech.pitch = 0.8;
          window.speechSynthesis.speak(speech);
      }
  },

  openWebPortal(target) {
    if (!target) {
        this.showToast("Spell Restriction: This dynamic portal is only for Voice Mode.", "error");
        return;
    }

    const portals = {
        "youtube": "https://www.youtube.com",
        "spotify": "https://open.spotify.com",
        "google": "https://www.google.com",
        "github": "https://www.github.com",
        "stackoverflow": "https://stackoverflow.com",
        "chatgpt": "https://chat.openai.com",
        "reddit": "https://www.reddit.com",
        "x": "https://x.com",
        "twitter": "https://twitter.com",
        "instagram": "https://www.instagram.com",
        "facebook": "https://www.facebook.com"
    };

    const slug = target.toLowerCase().trim();
    this.showToast(`Portal: Unlocking gateway to ${target}...`);
    // Opening is handled by the backend system_controller for 100% reliability
  },

  greetUser(data) {
    const rawMessage = (typeof data === 'object' && data.message) ? data.message : data;
    const isError = (typeof rawMessage === 'string' && rawMessage.startsWith("error:"));
    const message = isError ? rawMessage.replace("error:", "").trim() : rawMessage;
    
    this.showToast(message, isError ? "error" : "info");
    this.grandSorcererSpeak(message);
  },

  viewHistory() {
    window.location.href = "/history";
  }
};

export const interpretAndExecute = (action, result) => {
  EffectEngine.execute(action, result?.result || result?.message || result);
};
