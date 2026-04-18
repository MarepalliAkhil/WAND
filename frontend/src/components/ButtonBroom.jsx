import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * A specialized wrapper for magical buttons that triggers a small,
 * realistic broomstick animation flying Right to Left internally.
 */
const ButtonBroom = ({ children, onClick, className, style, disabled, ...props }) => {
    const [isFlying, setIsFlying] = useState(false);

    const handleClick = (e) => {
        if (disabled || isFlying) return;
        setIsFlying(true);
        
        // Trigger the animation
        setTimeout(() => setIsFlying(false), 900);
        
        // Call the original click handler
        if (onClick) onClick(e);
    };

    return (
        <div style={{ position: 'relative', width: '100%' }}>
            <button 
                {...props} 
                className={className}
                disabled={disabled}
                onClick={handleClick}
                style={{ 
                    ...style, 
                    position: 'relative', 
                    overflow: 'hidden' 
                }}
            >
                <span style={{ position: 'relative', zIndex: 2 }}>{children}</span>
                
                <AnimatePresence>
                    {isFlying && (
                        <motion.div
                            initial={{ right: '-30%', top: '10%', opacity: 0, rotate: 10 }}
                            animate={{ right: '110%', top: '15%', opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.8, ease: "circOut" }}
                            style={{
                                position: 'absolute',
                                width: '50px',
                                height: 'auto',
                                zIndex: 10,
                                pointerEvents: 'none',
                                filter: 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.6))'
                            }}
                        >
                            <img 
                                src="/assets/broom_realistic.png" 
                                alt="magic-broom" 
                                style={{ width: '100%', height: 'auto' }}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Internal Glow Trail */}
                <AnimatePresence>
                    {isFlying && (
                        <motion.div 
                            initial={{ x: '100%' }}
                            animate={{ x: '-100%' }}
                            transition={{ duration: 0.8, ease: "circOut" }}
                            style={{
                                position: 'absolute',
                                inset: 0,
                                background: 'linear-gradient(90deg, transparent, rgba(255, 215, 0, 0.3), transparent)',
                                zIndex: 1,
                                filter: 'blur(10px)'
                            }}
                        />
                    )}
                </AnimatePresence>
            </button>
        </div>
    );
};

export default ButtonBroom;
