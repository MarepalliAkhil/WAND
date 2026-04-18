import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const BroomAnimation = () => {
    const [isFlying, setIsFlying] = useState(false);

    useEffect(() => {
        const handleFly = () => {
            setIsFlying(true);
            setTimeout(() => setIsFlying(false), 2000);
        };

        window.addEventListener('broomFly', handleFly);
        return () => window.removeEventListener('broomFly', handleFly);
    }, []);

    return (
        <AnimatePresence>
            {isFlying && (
                <motion.div
                    initial={{ left: '-20%', top: '80%', rotate: -20, opacity: 0 }}
                    animate={{ 
                        left: '120%', 
                        top: '10%', 
                        rotate: [-20, -10, -15],
                        opacity: [0, 1, 1, 0]
                    }}
                    transition={{ duration: 1.8, ease: "easeInOut" }}
                    style={{
                        position: 'fixed',
                        zIndex: 9999,
                        width: '150px',
                        pointerEvents: 'none',
                        filter: 'drop-shadow(0 0 20px rgba(255, 215, 0, 0.4))'
                    }}
                >
                    <div style={{ position: 'relative', fontSize: '120px' }}>
                        🧹
                        {/* Particle Trail logic could go here, but for now simple glow */}
                        <motion.div 
                            animate={{ opacity: [0.5, 1, 0.5] }}
                            transition={{ repeat: Infinity, duration: 0.5 }}
                            style={{
                                position: 'absolute',
                                left: '0',
                                top: '50%',
                                background: 'radial-gradient(circle, #ffd700, transparent)',
                                width: '100px',
                                height: '100px',
                                zIndex: -1,
                                filter: 'blur(20px)'
                            }}
                        />
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default BroomAnimation;
