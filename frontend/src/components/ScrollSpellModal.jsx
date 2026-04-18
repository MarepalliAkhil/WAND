import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import "./ScrollSpellModal.css";

const ScrollSpellModal = ({ spell, isOpen, onClose }) => {
  if (!spell) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="scroll-modal-overlay">
           {/* Backdrop to close */}
          <motion.div 
            className="scroll-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          
          <motion.div 
            className="scroll-container"
            initial={{ scaleY: 0, opacity: 0, y: "-50%", x: "-50%" }}
            animate={{ scaleY: 1, opacity: 1, y: "-50%", x: "-50%" }}
            exit={{ scaleY: 0, opacity: 0, transition: { duration: 0.3 } }}
            transition={{ type: "spring", damping: 20, stiffness: 100 }}
          >
            {/* Scroll Handles */}
            <div className="scroll-handle top"></div>
            
            <div className="scroll-content">
              <div className="parchment-texture"></div>
              <div className="scroll-inner">
                <h2 className="scroll-spell-name">{spell.name}</h2>
                <div className="scroll-divider"></div>
                <p className="scroll-description">{spell.description}</p>
                <div className="scroll-meta">
                  <span>Category: {spell.category}</span>
                </div>
                
                <button 
                  className="cast-spell-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    // Execution is handled by the parent but this button looks good
                    const event = new CustomEvent('wand-execute-spell', { detail: spell.name });
                    window.dispatchEvent(event);
                    onClose();
                  }}
                >
                  Cast Spell
                </button>
              </div>
            </div>

            <div className="scroll-handle bottom"></div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ScrollSpellModal;
