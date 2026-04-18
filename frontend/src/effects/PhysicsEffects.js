import { gsap } from "gsap";
import { BaseEffect } from "./BaseEffect";

/**
 * High-fidelity Physics Effects using Canvas and GSAP for cinematic realism.
 */
export class PhysicsEffects extends BaseEffect {
  constructor() {
    super();
    this.ctx = null;
    this.canvas = null;
  }

  initCanvas() {
    this.init();
    this.canvas = document.createElement('canvas');
    this.canvas.style.cssText = 'position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none;';
    this.container.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    
    const resize = () => {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();
    this.cleanupResize = () => window.removeEventListener('resize', resize);
  }

  stop() {
    if (this.cleanupResize) this.cleanupResize();
    super.stop();
  }

  // ── Realistic Glass Break (fx_glass) ──────────────────────────────────────
  glassBreak() {
    this.initCanvas();
    this.playSound("https://actions.google.com/sounds/v1/foley/glass_shatter.ogg", 0.6);

    const centerX = this.canvas.width / 2;
    const centerY = this.canvas.height / 2;
    const fragments = [];

    // Create fragments with physics properties
    for (let i = 0; i < 60; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 10 + 5;
      fragments.push({
        x: centerX,
        y: centerY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 20 + 10,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.3,
        opacity: 1,
        points: this.generateFragmentPoints(Math.random() * 15 + 5)
      });
    }

    gsap.to({}, {
      duration: 10,
      onUpdate: () => {
        if (!this.isActive) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        fragments.forEach(f => {
          f.x += f.vx;
          f.y += f.vy;
          f.vy += 0.4; // Gravity
          f.rotation += f.rotationSpeed;
          f.opacity -= 0.0015;

          this.ctx.save();
          this.ctx.translate(f.x, f.y);
          this.ctx.rotate(f.rotation);
          this.ctx.globalAlpha = Math.max(0, f.opacity);
          
          this.ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
          this.ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
          this.ctx.lineWidth = 1;
          
          this.ctx.beginPath();
          this.ctx.moveTo(f.points[0].x, f.points[0].y);
          for(let j=1; j<f.points.length; j++) {
              this.ctx.lineTo(f.points[j].x, f.points[j].y);
          }
          this.ctx.closePath();
          this.ctx.fill();
          this.ctx.stroke();
          this.ctx.restore();
        });
      },
      onComplete: () => this.stop()
    });
  }

  generateFragmentPoints(radius) {
      const points = [];
      const steps = 3 + Math.floor(Math.random() * 3);
      for(let i=0; i<steps; i++){
          const a = (i/steps) * Math.PI * 2;
          const r = radius * (0.8 + Math.random() * 0.4);
          points.push({x: Math.cos(a) * r, y: Math.sin(a) * r});
      }
      return points;
  }

  // ── Cinematic Water Splash (fx_water) ─────────────────────────────────────
  waterSplash() {
    this.initCanvas();
    this.playSound("https://actions.google.com/sounds/v1/foley/water_splash.ogg", 0.5);

    const ripples = [];
    const createRipple = (x, y) => {
      ripples.push({ x, y, r: 0, opacity: 1, maxR: Math.random() * 200 + 300 });
    };

    createRipple(this.canvas.width / 2, this.canvas.height / 2);
    // Add secondary ripples
    setTimeout(() => createRipple(this.canvas.width / 2 + 50, this.canvas.height / 2 - 30), 200);

    gsap.to({}, {
      duration: 10,
      onUpdate: () => {
        if (!this.isActive) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        ripples.forEach((r, i) => {
          r.r += (r.maxR - r.r) * 0.02; // Logarithmic expansion
          r.opacity -= 0.0015;
          
          this.ctx.save();
          this.ctx.beginPath();
          this.ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
          this.ctx.strokeStyle = `rgba(174, 224, 255, ${Math.max(0, r.opacity)})`;
          this.ctx.lineWidth = 3 * r.opacity;
          this.ctx.stroke();

          // Sub-ripples (waves)
          if (r.r > 50) {
              this.ctx.beginPath();
              this.ctx.arc(r.x, r.y, r.r * 0.7, 0, Math.PI * 2);
              this.ctx.strokeStyle = `rgba(174, 224, 255, ${Math.max(0, r.opacity * 0.5)})`;
              this.ctx.stroke();
          }
          this.ctx.restore();
        });
      },
      onComplete: () => this.stop()
    });
  }
}

