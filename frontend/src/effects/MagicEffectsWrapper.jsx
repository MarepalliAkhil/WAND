import React, { useState, useEffect, useRef, useCallback } from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";

/**
 * MagicEffectsWrapper: The high-fidelity visual engine for Project W.A.N.D.
 * Handles tsparticles for explosives and Custom Canvas for environmental physics.
 */
const MagicEffectsWrapper = () => {
    const [init, setInit] = useState(false);
    const [activeEffect, setActiveEffect] = useState(null);
    const canvasRef = useRef(null);
    const animationFrameRef = useRef(null);

    // 1. Initialize Particles Engine
    useEffect(() => {
        initParticlesEngine(async (engine) => {
            await loadSlim(engine);
        }).then(() => {
            setInit(true);
        });
    }, []);

    // 2. Listen for Spell Events
    useEffect(() => {
        const handleSpell = (e) => {
            const { effect } = e.detail;
            console.log(`[MagicEngine] Awakening effect: ${effect}`);
            setActiveEffect(effect);
            
            // Auto-cleanup environmental effects after duration
            if (effect.startsWith("fx_")) {
                setTimeout(() => setActiveEffect(null), 8000);
            }
        };

        window.addEventListener('wand-cast-spell', handleSpell);
        return () => window.removeEventListener('wand-cast-spell', handleSpell);
    }, []);

    // 3. High-Fidelity Canvas Logic
    const runCanvasEffect = useCallback((effect) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        let particles = [];
        let ripples = [];
        let fogLayers = [];
        let shards = [];

        if (effect === "fx_rain") {
            particles = Array.from({ length: 1500 }, () => ({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                len: Math.random() * 25 + 15,
                speed: Math.random() * 20 + 15,
                opacity: Math.random() * 0.4 + 0.1,
                accel: Math.random() * 0.2 + 0.1
            }));
        } else if (effect === "fx_fog") {
            fogLayers = Array.from({ length: 5 }, () => ({
                x: Math.random() * canvas.width,
                y: canvas.height / 2 + Math.random() * (canvas.height / 2),
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 1,
                size: Math.random() * 400 + 300,
                opacity: Math.random() * 0.2 + 0.1
            }));
        } else if (effect === "fx_water") {
            for(let i=0; i<3; i++) {
                ripples.push({ 
                    x: canvas.width * Math.random(), 
                    y: canvas.height * Math.random(), 
                    r: 0, a: 1, speed: Math.random() * 2 + 1 
                });
            }
        } else if (effect === "fx_glass") {
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            for(let i=0; i<40; i++) {
                shards.push({
                    x: centerX,
                    y: centerY,
                    vx: (Math.random() - 0.5) * 30,
                    vy: (Math.random() - 0.5) * 30,
                    rotation: Math.random() * Math.PI * 2,
                    vr: (Math.random() - 0.5) * 0.2,
                    size: Math.random() * 20 + 10,
                    opacity: 1,
                    gravity: 0.6
                });
            }
        }

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            if (effect === "fx_rain") {
                ctx.lineCap = "round";
                particles.forEach(p => {
                    ctx.beginPath();
                    ctx.lineWidth = 1;
                    ctx.strokeStyle = `rgba(174, 194, 224, ${p.opacity})`;
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p.x, p.y + p.len);
                    ctx.stroke();

                    p.y += p.speed;
                    p.speed += p.accel; // Gravity effect
                    
                    if (p.y > canvas.height) {
                        p.y = -p.len;
                        p.x = Math.random() * canvas.width;
                        p.speed = Math.random() * 20 + 15;
                    }
                });
            } else if (effect === "fx_fog") {
                fogLayers.forEach(l => {
                    const grad = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.size);
                    grad.addColorStop(0, `rgba(200, 200, 220, ${l.opacity})`);
                    grad.addColorStop(1, `rgba(200, 200, 220, 0)`);
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.arc(l.x, l.y, l.size, 0, Math.PI * 2);
                    ctx.fill();

                    l.x += l.vx;
                    l.y += l.vy;

                    if (l.x < -l.size) l.x = canvas.width + l.size;
                    if (l.x > canvas.width + l.size) l.x = -l.size;
                    if (l.y < canvas.height/2) l.vy *= -1;
                    if (l.y > canvas.height) l.vy *= -1;
                });
            } else if (effect === "fx_water") {
                ripples.forEach((r, i) => {
                    ctx.beginPath();
                    ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
                    ctx.strokeStyle = `rgba(100, 200, 255, ${r.a * 0.5})`;
                    ctx.lineWidth = 2;
                    ctx.stroke();
                    
                    r.r += r.speed;
                    r.a -= 0.005;
                    if (r.a <= 0) ripples.splice(i, 1);
                });
                if (Math.random() > 0.96) ripples.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    r: 0, a: 1, speed: Math.random() * 2 + 1
                });
            } else if (effect === "fx_glass") {
                shards.forEach((s, i) => {
                    ctx.save();
                    ctx.translate(s.x, s.y);
                    ctx.rotate(s.rotation);
                    ctx.beginPath();
                    ctx.moveTo(-s.size/2, -s.size/2);
                    ctx.lineTo(s.size/2, -s.size/6);
                    ctx.lineTo(s.size/4, s.size/2);
                    ctx.closePath();
                    ctx.fillStyle = `rgba(200, 230, 255, ${s.opacity * 0.6})`;
                    ctx.strokeStyle = `rgba(255, 255, 255, ${s.opacity})`;
                    ctx.fill();
                    ctx.stroke();
                    ctx.restore();

                    s.x += s.vx;
                    s.y += s.vy;
                    s.vy += s.gravity;
                    s.rotation += s.vr;
                    s.opacity -= 0.005;

                    if (s.opacity <= 0) shards.splice(i, 1);
                });
            }

            animationFrameRef.current = requestAnimationFrame(animate);
        };

        animate();
    }, []);

    useEffect(() => {
        if (["fx_rain", "fx_ember", "fx_water", "fx_fog", "fx_glass"].includes(activeEffect)) {
            runCanvasEffect(activeEffect);
        } else {
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        }
        return () => {
           if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        };
    }, [activeEffect, runCanvasEffect]);

    if (!init) return null;

    // 4. Particles Configuration (Fireworks)
    const fireworkOptions = {
        fullScreen: { enable: true, zIndex: 100000 },
        emitters: {
            direction: "top",
            life: { count: 0, duration: 0.1, delay: 0.1 },
            rate: { quantity: 5, delay: 0.2 },
            size: { width: 100, height: 0 },
            position: { y: 100, x: 50 }
        },
        particles: {
            number: { value: 0 },
            color: { value: ["#ff0000", "#00ff00", "#0000ff", "#ffff00", "#ff00ff"] },
            shape: { type: "circle" },
            opacity: {
                value: { min: 0.3, max: 0.8 },
                animation: { enable: true, speed: 0.5, startValue: "max", destroy: "min" }
            },
            size: { value: { min: 1, max: 3 } },
            move: {
                enable: true,
                speed: { min: 5, max: 15 },
                direction: "top",
                outModes: "destroy",
                gravity: { enable: true, acceleration: 10 }
            }
        }
    };

    return (
        <div id="wand-magic-layer" style={{ pointerEvents: 'none', position: 'fixed', inset: 0, zIndex: 999999 }}>
            {activeEffect === "fx_crackers" && (
                <Particles id="tsparticles-fireworks" options={fireworkOptions} />
            )}

            {["fx_rain", "fx_ember", "fx_water", "fx_fog", "fx_glass"].includes(activeEffect) && (
                <canvas 
                    ref={canvasRef} 
                    style={{ 
                        position: 'fixed', 
                        inset: 0, 
                        width: '100vw', 
                        height: '100vh',
                        pointerEvents: 'none',
                        filter: activeEffect === "fx_fog" ? 'blur(20px)' : 'none'
                    }} 
                />
            )}
        </div>
    );
};


export default MagicEffectsWrapper;
