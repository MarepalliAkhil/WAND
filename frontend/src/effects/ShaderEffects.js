import * as THREE from 'three';
import { BaseEffect } from "./BaseEffect";

/**
 * High-fidelity Shader Effects using WebGL/Three.js for cinematic realism.
 */
export class ShaderEffects extends BaseEffect {
  constructor() {
    super();
    // Static singleton management
    if (!ShaderEffects.renderer) {
      this.initPersistentContext();
    }
    this.renderer = ShaderEffects.renderer;
    this.scene = ShaderEffects.scene;
    this.camera = ShaderEffects.camera;
    this.material = null;
    this.animationId = null;
    this.stopTimeout = null;
  }

  initPersistentContext() {
    console.log("[SHADER ENGINE] Initializing persistent WebGL context.");
    ShaderEffects.scene = new THREE.Scene();
    ShaderEffects.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    ShaderEffects.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isMobile,
      powerPreference: 'high-performance'
    });

    ShaderEffects.renderer.setSize(window.innerWidth, window.innerHeight);
    ShaderEffects.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Persistent static container
    ShaderEffects.container = document.createElement('div');
    ShaderEffects.container.id = 'shader-persistent-container';
    ShaderEffects.container.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;pointer-events:none;z-index:99999999;';
    ShaderEffects.container.appendChild(ShaderEffects.renderer.domElement);
    document.body.appendChild(ShaderEffects.container);

    window.addEventListener('resize', () => {
      ShaderEffects.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  start() {
    // Ensure container exists in DOM (e.g., after navigating back to Home)
    if (!document.getElementById('shader-persistent-container')) {
      document.body.appendChild(ShaderEffects.container);
    }

    if (this.stopTimeout) clearTimeout(this.stopTimeout);
    
    // Stop any existing animation loop
    if (this.animationId) cancelAnimationFrame(this.animationId);

    // Clear scene children
    while (this.scene.children.length > 0) {
      const obj = this.scene.children[0];
      this.scene.remove(obj);
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    }

    this.isActive = true;
    this.animate();
  }

  animate(time = 0) {
    if (!this.isActive) return;
    this.animationId = requestAnimationFrame(this.animate.bind(this));
    if (this.material && this.material.uniforms.uTime) {
      this.material.uniforms.uTime.value = time * 0.001;
    }
    this.renderer.render(this.scene, this.camera);
  }

  stop() {
    this.isActive = false;
    if (this.stopTimeout) clearTimeout(this.stopTimeout);
    if (this.animationId) cancelAnimationFrame(this.animationId);

    // Clear scene children without destroying renderer
    while (this.scene.children.length > 0) {
      const obj = this.scene.children[0];
      this.scene.remove(obj);
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    }
    this.renderer.clear();
    
    // Manually handle what super.stop() would do without killing the persistent container
    BaseEffect.activeEffects.delete(this);
  }

  // ── Cinematic Fog (fx_fog) ────────────────────────────────────────────────
  fogEffect() {
    this.start();
    
    const geometry = new THREE.PlaneGeometry(2, 2);
    const fragmentShader = `
      uniform float uTime;
      varying vec2 vUv;

      // Realistic FBM Noise
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float noise(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p);
          vec2 u = f*f*(3.0-2.0*f);
          return mix(mix(hash(i + vec2(0,0)), hash(i + vec2(1,0)), u.x),
                     mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x), u.y);
      }
      float fbm(vec2 p) {
          float v = 0.0; float a = 0.5;
          for (int i = 0; i < 5; i++) {
              v += a * noise(p); p *= 2.0; a *= 0.5;
          }
          return v;
      }

      void main() {
        vec2 uv = vUv;
        vec2 q = vec2(fbm(uv + uTime * 0.1), fbm(uv + vec2(1.0)));
        float n = fbm(uv + q + uTime * 0.05);
        
        float alpha = smoothstep(0.2, 0.8, n) * 0.4;
        vec3 fogColor = vec3(0.7, 0.8, 0.9); // Mystical bluish fog
        gl_FragColor = vec4(fogColor, alpha);
      }
    `;

    this.material = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = vec4(position, 1.0); }
      `,
      fragmentShader,
      transparent: true,
    });

    this.scene.add(new THREE.Mesh(geometry, this.material));
    this.animate();
    this.stopTimeout = setTimeout(() => this.stop(), 10000);
  }

  // ── Cinematic Aurora (fx_aurora) ──────────────────────────────────────────
  auroraGlow() {
    this.start();
    
    const geometry = new THREE.PlaneGeometry(2, 2);
    const fragmentShader = `
      uniform float uTime;
      varying vec2 vUv;

      float noise(vec2 p) {
          return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453123);
      }

      void main() {
        vec2 uv = vUv;
        float wave = sin(uv.x * 3.0 + uTime * 0.5) * 0.1 + sin(uv.x * 7.0 - uTime * 0.2) * 0.05;
        float dist = abs(uv.y - 0.5 + wave);
        
        // Multi-color spectral gradient
        vec3 color1 = vec3(0.0, 1.0, 0.7); // Cyan
        vec3 color2 = vec3(0.5, 0.0, 1.0); // Purple
        vec3 color3 = vec3(0.1, 0.8, 0.2); // Green
        
        vec3 finalColor = mix(color1, color2, sin(uTime * 0.3) * 0.5 + 0.5);
        finalColor = mix(finalColor, color3, cos(uv.x * 2.0 + uTime) * 0.5 + 0.5);
        
        float alpha = smoothstep(0.4, 0.0, dist) * 0.5;
        alpha *= (0.6 + 0.4 * sin(uv.x * 10.0 + uTime)); // Twinkle / flow effect

        gl_FragColor = vec4(finalColor, alpha);
      }
    `;

    this.material = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = vec4(position, 1.0); }
      `,
      fragmentShader,
      transparent: true,
    });

    this.scene.add(new THREE.Mesh(geometry, this.material));
    this.animate();
    this.stopTimeout = setTimeout(() => this.stop(), 10000);
  }

  // ── Protego Shield (fx_hp_protego) ──────────────────────────────────────────
  protegoShield() {
    this.start();
    const geometry = new THREE.PlaneGeometry(2, 2);
    const fragmentShader = `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 uv = vUv - 0.5;
        float dist = length(uv);
        float ripple = sin(dist * 20.0 - uTime * 5.0) * 0.5 + 0.5;
        float mask = smoothstep(0.45, 0.44, dist) * smoothstep(0.3, 0.44, dist);
        vec3 blue = vec3(0.1, 0.5, 1.0) * ripple;
        gl_FragColor = vec4(blue, mask * 0.6);
      }
    `;
    this.material = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }`,
      fragmentShader,
      transparent: true,
    });
    this.scene.add(new THREE.Mesh(geometry, this.material));
    this.animate();
    this.stopTimeout = setTimeout(() => this.stop(), 5000);
  }

  // ── Expelliarmus Beam (fx_hp_expelliarmus) ──────────────────────────────────
  expelliarmusBeam() {
    this.start();
    const geometry = new THREE.PlaneGeometry(2, 2);
    const fragmentShader = `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float beam = smoothstep(0.05, 0.0, abs(vUv.y - 0.5 + sin(vUv.x * 10.0 + uTime * 20.0) * 0.02));
        float glow = smoothstep(0.2, 0.0, abs(vUv.y - 0.5)) * 0.3;
        vec3 color = vec3(1.0, 0.3, 0.1);
        gl_FragColor = vec4(color, (beam + glow) * smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x));
      }
    `;
    this.material = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }`,
      fragmentShader,
      transparent: true,
    });
    this.scene.add(new THREE.Mesh(geometry, this.material));
    this.animate();
    this.stopTimeout = setTimeout(() => this.stop(), 3000);
  }

  // ── Lumos Burst (fx_hp_lumos) ───────────────────────────────────────────────
  lumosBurst() {
    this.start();
    const geometry = new THREE.PlaneGeometry(2, 2);
    const fragmentShader = `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 uv = vUv - 0.5;
        float dist = length(uv);
        float burst = smoothstep(uTime * 0.5, uTime * 0.4, dist) * (1.0 - uTime);
        vec3 color = vec3(1.0, 0.95, 0.8);
        gl_FragColor = vec4(color, burst * 0.8);
      }
    `;
    this.material = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }`,
      fragmentShader,
      transparent: true,
    });
    this.scene.add(new THREE.Mesh(geometry, this.material));
    this.animate();
    this.stopTimeout = setTimeout(() => this.stop(), 2000);
  }

  // ── Realistic Alohomora Ritual (fx_hp_alohomora) ───────────────────────────
  alohomoraRitual() {
    this.start();
    const geometry = new THREE.PlaneGeometry(2, 2);
    const fragmentShader = `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 uv = vUv - 0.5;
        float dist = length(uv);
        float angle = atan(uv.y, uv.x);
        
        // Multi-layered ritual ring
        float ring1 = smoothstep(0.35, 0.34, dist) * smoothstep(0.32, 0.33, dist);
        float ring2 = smoothstep(0.30, 0.29, dist) * smoothstep(0.28, 0.29, dist);
        
        // Rotating "teeth" or runes
        float runes = step(0.9, sin(angle * 12.0 + uTime * 3.0)) * ring1;
        
        // Pulsing core
        float core = smoothstep(0.1, 0.0, dist) * (sin(uTime * 10.0) * 0.5 + 0.5);
        
        vec3 color = vec3(1.0, 0.8, 0.4); // Ancient Gold
        float alpha = (ring1 + ring2 + runes + core) * (1.0 - smoothstep(1.5, 2.0, uTime));
        
        gl_FragColor = vec4(color, alpha * 0.8);
      }
    `;
    this.material = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }`,
      fragmentShader,
      transparent: true,
    });
    this.scene.add(new THREE.Mesh(geometry, this.material));
    this.animate();
    this.stopTimeout = setTimeout(() => this.stop(), 3000);
  }

  // ── Realistic Accio Vortex (fx_hp_accio) ───────────────────────────────────
  accioVortex() {
    this.start();
    const geometry = new THREE.PlaneGeometry(2, 2);
    const fragmentShader = `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 uv = vUv - 0.5;
        float dist = length(uv);
        float angle = atan(uv.y, uv.x);
        
        // Gravitational pull distortion
        float pull = sin(dist * 10.0 - uTime * 20.0);
        float mask = smoothstep(0.5, 0.0, dist);
        
        // Streaks of light pulling in
        float streaks = step(0.95, sin(angle * 5.0 + uTime * 15.0 + dist * 10.0));
        
        vec3 color = vec3(0.4, 0.6, 1.0); // Arcane Blue
        gl_FragColor = vec4(color, streaks * mask * 0.5);
      }
    `;
    this.material = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }`,
      fragmentShader,
      transparent: true,
    });
    this.scene.add(new THREE.Mesh(geometry, this.material));
    this.animate();
    this.stopTimeout = setTimeout(() => this.stop(), 2000);
  }

  // ── Realistic Patronus Wave (fx_hp_expecto_patronum) ───────────────────────
  patronumWave() {
    this.start();
    const geometry = new THREE.PlaneGeometry(2, 2);
    const fragmentShader = `
      uniform float uTime;
      varying vec2 vUv;
      
      float noise(vec2 p) {
          return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453123);
      }

      void main() {
        vec2 uv = vUv;
        // Distorted displacement
        float d = noise(uv + uTime * 0.1);
        vec2 distortedUv = uv + vec2(d) * 0.05;
        
        float wave = sin(distortedUv.y * 10.0 - uTime * 5.0) * 0.5 + 0.5;
        float alpha = smoothstep(0.1, 0.5, wave) * 0.4;
        
        vec3 color = vec3(0.6, 0.9, 1.0); // Spirit Blue
        gl_FragColor = vec4(color, alpha);
      }
    `;
    this.material = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }`,
      fragmentShader,
      transparent: true,
    });
    this.scene.add(new THREE.Mesh(geometry, this.material));
    this.animate();
    this.stopTimeout = setTimeout(() => this.stop(), 5000);
  }
}

