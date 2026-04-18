/**
 * Base class for all special effects.
 * Handles lifecycle management and common cleanup logic.
 */
export class BaseEffect {
  static activeEffects = new Set();

  constructor() {
    this.container = null;
    this.isActive = false;
  }

  /**
   * Initialize the effect container.
   */
  init(zIndex = 99999999) {
    if (this.container) return;
    this.isActive = true;
    
    this.container = document.createElement('div');
    this.container.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      z-index: ${zIndex};
      pointer-events: none;
      overflow: hidden;
    `;
    document.body.appendChild(this.container);
    BaseEffect.activeEffects.add(this);
  }

  static clearAll() {
    BaseEffect.activeEffects.forEach(effect => effect.stop());
    BaseEffect.activeEffects.clear();
  }

  /**
   * Abstract start method.
   */
  start() {
    this.isActive = true;
  }

  /**
   * Stop and cleanup the effect.
   */
  stop() {
    this.isActive = false;
    if (this.container && this.container.parentNode) {
      document.body.removeChild(this.container);
    }
    this.container = null;
    BaseEffect.activeEffects.delete(this);
  }

  /**
   * Helper to play sound.
   */
  playSound(url, volume = 0.5) {
    try {
      const audio = new Audio(url);
      audio.volume = volume;
      audio.play().catch(() => {}); // Autoplay might block
      return audio;
    } catch (e) {
      console.warn("Audio playback failed:", e);
    }
  }
}
