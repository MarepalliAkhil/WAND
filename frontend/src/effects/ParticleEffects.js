import { BaseEffect } from "./BaseEffect";

/**
 * High-Performance Canvas-based Cinematic Effects.
 * Replaces old HTML-element-based particles with optimized Canvas rendering.
 */
export class ParticleEffects extends BaseEffect {
  constructor() {
    super();
    this.canvas = null;
    this.ctx = null;
    this.particles = [];
    this.animationId = null;
    this.type = null;
    this.fps = 60;
    this.lastTime = performance.now();
    this.frameCount = 0;
    this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    this.initCanvas();
  }

  ensureCanvas() {
    if (!document.getElementById('cinematic-canvas')) {
        this.initCanvas();
    }
  }

  initCanvas() {
    if (document.getElementById('cinematic-canvas')) {
        this.canvas = document.getElementById('cinematic-canvas');
    } else {
        this.canvas = document.createElement('canvas');
        this.canvas.id = 'cinematic-canvas';
        this.canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:999999;';
        document.body.appendChild(this.canvas);
    }
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    if (this.canvas) {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
  }

  clear() {
    this.particles = [];
    if (this.animationId) cancelAnimationFrame(this.animationId);
    if (this.ctx) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.type = null;
  }

  animate() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Global atmospheric effects (Lightning for rain)
    if (this.type === 'rain' && Math.random() < 0.005) {
        this.flash();
    }

    this.particles.forEach((p, i) => {
        p.update();
        p.draw(this.ctx);
        if (p.dead) this.particles.splice(i, 1);
    });

    // FPS Balancing: If FPS is too low, slice particles
    const now = performance.now();
    this.frameCount++;
    if (now > this.lastTime + 1000) {
        this.fps = Math.round((this.frameCount * 1000) / (now - this.lastTime));
        this.frameCount = 0;
        this.lastTime = now;
        
        if (this.fps < 30 && this.particles.length > 20) {
            console.warn(`[MAGIC PERFORMANCE] FPS dropped to ${this.fps}. Reducing particle load.`);
            this.particles = this.particles.slice(0, Math.floor(this.particles.length * 0.7));
        }
    }

    if (this.particles.length > 0) {
        this.animationId = requestAnimationFrame(() => this.animate());
    } else {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  flash() {
      const overlay = document.createElement('div');
      overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:white;opacity:0.3;z-index:1000000;pointer-events:none;';
      document.body.appendChild(overlay);
      setTimeout(() => overlay.remove(), 50);
  }

  // Helper to scale particle count per device
  getParticleCount(count) {
    return this.isMobile ? Math.floor(count * 0.5) : count;
  }

  // ── SPELLS ────────────────────────────────────────────────────────────────

  snow() {
    this.ensureCanvas();
    this.clear();
    this.type = 'snow';
    const count = this.getParticleCount(150);
    for (let i = 0; i < count; i++) {
        this.particles.push(new Snowflake(this.canvas.width, this.canvas.height));
    }
    this.animate();
  }

  rain() {
    this.ensureCanvas();
    this.clear();
    this.type = 'rain';
    const count = this.getParticleCount(200);
    for (let i = 0; i < count; i++) {
        this.particles.push(new Raindrop(this.canvas.width, this.canvas.height));
    }
    this.animate();
  }

  stardust() {
    this.ensureCanvas();
    this.clear();
    this.type = 'stardust';
    const count = this.getParticleCount(100);
    for (let i = 0; i < count; i++) {
        this.particles.push(new Star(this.canvas.width, this.canvas.height));
    }
    this.animate();
  }

  emberEffect() {
    this.ensureCanvas();
    this.clear();
    this.type = 'ember';
    const count = this.getParticleCount(80);
    for (let i = 0; i < count; i++) {
        this.particles.push(new Ember(this.canvas.width, this.canvas.height));
    }
    this.animate();
  }

  incendio() {
    this.ensureCanvas();
    this.clear();
    this.type = 'incendio';
    const count = this.getParticleCount(150);
    for (let i = 0; i < count; i++) {
        this.particles.push(new FireParticle(this.canvas.width, this.canvas.height));
    }
    this.animate();
  }

  aguamenti() {
    this.ensureCanvas();
    this.clear();
    this.type = 'aguamenti';
    const count = this.getParticleCount(200);
    for (let i = 0; i < count; i++) {
        this.particles.push(new WaterParticle(this.canvas.width, this.canvas.height));
    }
    this.animate();
  }

  expectoPatronum() {
    this.ensureCanvas();
    this.clear();
    this.type = 'patronum';
    const count = this.getParticleCount(100);
    for (let i = 0; i < count; i++) {
        this.particles.push(new SpiritParticle(this.canvas.width, this.canvas.height));
    }
    this.animate();
  }

  crackers() {
      this.ensureCanvas();
      this.clear();
      this.type = 'crackers';
      const x = this.canvas.width / 2;
      const y = this.canvas.height / 3;
      const count = this.getParticleCount(100);
      for (let i = 0; i < count; i++) {
          this.particles.push(new Firework(x, y));
      }
      this.animate();
  }
}

// ── PARTICLE CLASSES ────────────────────────────────────────────────────────

const texturePaths = {
    fire: '/assets/magic/fire_spark.png',
    water: '/assets/magic/water_drop.png',
    spirit: '/assets/magic/orb_core.png'
};

const textures = {
    fire: new Image(),
    water: new Image(),
    spirit: new Image()
};

const texturesLoaded = {};
const loadPromise = Promise.all(
    Object.keys(texturePaths).map(key => {
        return new Promise((resolve) => {
            textures[key].onload = () => {
                texturesLoaded[key] = true;
                resolve();
            };
            textures[key].onerror = () => {
                console.error(`[MAGIC ERR] Failed to load texture: ${texturePaths[key]}`);
                resolve(); // Still resolve to let others load
            };
            textures[key].src = texturePaths[key];
        });
    })
);

class FireParticle {
    constructor(w, h) {
        this.w = w; this.h = h;
        this.reset();
    }
    reset() {
        this.x = (this.w / 2) + (Math.random() * 200 - 100);
        this.y = this.h + 20;
        this.size = Math.random() * 80 + 40;
        this.speedY = Math.random() * 5 + 3;
        this.speedX = Math.random() * 2 - 1;
        this.life = 1;
        this.rotation = Math.random() * Math.PI * 2;
    }
    update() {
        this.y -= this.speedY;
        this.x += this.speedX;
        this.life -= 0.01;
        this.rotation += 0.02;
        if (this.life <= 0) this.reset();
    }
    draw(ctx) {
        ctx.save();
        const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size/2);
        grad.addColorStop(0, `rgba(255, 100, 0, ${this.life})`);
        grad.addColorStop(0.4, `rgba(255, 50, 0, ${this.life * 0.6})`);
        grad.addColorStop(1, 'rgba(255, 0, 0, 0)');
        
        ctx.fillStyle = grad;
        ctx.globalCompositeOperation = 'lighter';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size/2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class WaterParticle {
    constructor(w, h) {
        this.w = w; this.h = h;
        this.reset();
    }
    reset() {
        this.x = this.w / 2;
        this.y = this.h / 4;
        this.size = Math.random() * 8 + 4;
        const ang = Math.random() * Math.PI * 2;
        const speed = Math.random() * 8 + 4;
        this.vx = Math.cos(ang) * speed;
        this.vy = Math.sin(ang) * speed;
        this.life = 1;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.2; // Gravity
        this.life -= 0.015;
        if (this.life <= 0) this.reset();
    }
    draw(ctx) {
        ctx.save();
        const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
        grad.addColorStop(0, `rgba(100, 200, 255, ${this.life})`);
        grad.addColorStop(1, 'rgba(0, 50, 200, 0)');
        
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class SpiritParticle {
    constructor(w, h) {
        this.w = w; this.h = h;
        this.reset();
    }
    reset() {
        this.x = 0;
        this.y = this.h / 2 + (Math.random() * 200 - 100);
        this.size = Math.random() * 100 + 50;
        this.speedX = Math.random() * 20 + 15;
        this.life = 1;
        this.offset = Math.random() * 1000;
    }
    update() {
        this.x += this.speedX;
        this.y += Math.sin(this.offset + Date.now() * 0.005) * 5;
        this.life -= 0.008;
        if (this.life <= 0) this.reset();
        if (this.x > this.w) this.reset();
    }
    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life * 0.4;
        const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
        grad.addColorStop(0, 'rgba(200, 240, 255, 1)');
        grad.addColorStop(0.3, 'rgba(100, 200, 255, 0.4)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.fillStyle = grad;
        ctx.shadowBlur = 40;
        ctx.shadowColor = '#00f2ff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class Snowflake {
    constructor(w, h) {
        this.w = w; this.h = h;
        this.reset();
    }
    reset() {
        this.x = Math.random() * this.w;
        this.y = Math.random() * -this.h;
        this.size = Math.random() * 3 + 1;
        this.speed = Math.random() * 1 + 0.5;
        this.velX = Math.random() * 0.5 - 0.25;
    }
    update() {
        this.y += this.speed;
        this.x += this.velX;
        if (this.y > this.h) this.reset();
    }
    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.shadowBlur = 5;
        ctx.shadowColor = '#60a5fa';
        ctx.fill();
    }
}

class Raindrop {
    constructor(w, h) {
        this.w = w; this.h = h;
        this.reset();
    }
    reset() {
        this.x = Math.random() * this.w;
        this.y = Math.random() * -this.h;
        this.len = Math.random() * 20 + 10;
        this.speed = Math.random() * 10 + 10;
    }
    update() {
        this.y += this.speed;
        if (this.y > this.h) this.reset();
    }
    draw(ctx) {
        ctx.strokeStyle = 'rgba(174, 194, 224, 0.5)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x, this.y + this.len);
        ctx.stroke();
    }
}

class Star {
    constructor(w, h) {
        this.w = w; this.h = h;
        this.reset();
    }
    reset() {
        this.x = Math.random() * this.w;
        this.y = Math.random() * this.h;
        this.size = Math.random() * 2;
        this.alpha = Math.random();
        this.dir = Math.random() > 0.5 ? 1 : -1;
    }
    update() {
        this.alpha += 0.01 * this.dir;
        if (this.alpha > 1 || this.alpha < 0) this.dir *= -1;
    }
    draw(ctx) {
        ctx.fillStyle = `rgba(255, 215, 0, ${this.alpha})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'gold';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

class Ember {
    constructor(w, h) {
        this.w = w; this.h = h;
        this.reset();
    }
    reset() {
        this.x = Math.random() * this.w;
        this.y = this.h + Math.random() * 100;
        this.size = Math.random() * 3 + 1;
        this.speedY = Math.random() * 1 + 1;
        this.speedX = Math.random() * 2 - 1;
        this.life = 1;
    }
    update() {
        this.y -= this.speedY;
        this.x += this.speedX;
        this.life -= 0.005;
        if (this.life <= 0) this.reset();
    }
    draw(ctx) {
        ctx.fillStyle = `rgba(255, 69, 0, ${this.life})`;
        ctx.shadowBlur = 15;
        ctx.shadowColor = 'red';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

class Firework {
    constructor(x, y) {
        this.x = x; this.y = y;
        this.reset();
    }
    reset() {
        const ang = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 2;
        this.vx = Math.cos(ang) * speed;
        this.vy = Math.sin(ang) * speed;
        this.life = 1;
        this.color = `hsl(${Math.random() * 360}, 100%, 50%)`;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.1; // Gravity
        this.life -= 0.02;
    }
    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.life;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
    get dead() { return this.life <= 0; }
}
