import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const MagicalScroll = () => {
    const [message, setMessage] = useState(null);

    useEffect(() => {
        const handleMessage = (e) => {
            setMessage(e.detail);
            const duration = e.detail?.duration || 4000;
            setTimeout(() => setMessage(null), duration);
        };

        window.addEventListener('magicMessage', handleMessage);
        return () => window.removeEventListener('magicMessage', handleMessage);
    }, []);

    return (
        <AnimatePresence>
            {message && (
                <motion.div
                    initial={{ height: 0, opacity: 0, scaleY: 0 }}
                    animate={{ height: 'auto', opacity: 1, scaleY: 1 }}
                    exit={{ height: 0, opacity: 0, scaleY: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    style={{
                        position: 'fixed',
                        top: '15%',
                        left: '50%',
                        x: '-50%',
                        zIndex: 10000,
                        width: '350px',
                        transformOrigin: 'top'
                    }}
                >
                    <div className="parchment-scroll">
                        <div style={{ padding: '20px 10px' }}>
                            <h3 className="scroll-text" style={{ 
                                color: message.type === 'error' ? '#8b0000' : '#3e2723',
                                fontSize: '1.1rem',
                                margin: 0
                            }}>
                                {message.text}
                            </h3>
                            {message.type === 'success' && (
                                <div style={{ 
                                    textAlign: 'center', 
                                    marginTop: '8px', 
                                    fontSize: '12px', 
                                    color: '#5d4037', 
                                    fontStyle: 'italic',
                                    opacity: 0.7
                                }}>
                                    - The Grand Sorcerer
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default MagicalScroll;
