import React, { useState } from 'react';
import { spellService } from '../services/spellService';
import { historyService } from '../services/historyService';
import { authService } from '../services/authService';

const SpellModal = ({ spell, onClose }) => {
  const [executing, setExecuting] = useState(false);
  const isGuest = authService.isGuest();

  if (!spell) return null;

  const handleExecute = async () => {
    setExecuting(true);
    
    try {
      await spellService.castSpell(spell.name);

      // Close modal after a short delay to let them see the "Incanting" state
      setTimeout(() => {
        onClose();
      }, 800);
    } catch (err) {
      console.error('Execution Error:', err);
      setExecuting(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose} className="fade-in">
      <div style={styles.modal} onClick={e => e.stopPropagation()} className="spell-modal-content">
        <button style={styles.closeBtn} onClick={onClose}>&times;</button>
        
        <div style={styles.parchmentEffect}>
          <div style={styles.header}>
            <span style={styles.category}>{spell.category}</span>
            <div style={styles.ornamentLine}></div>
          </div>
          
          <h2 style={styles.title}>{spell.name}</h2>
          
          <div style={styles.content}>
            <p style={styles.desc}>{spell.description}</p>
            
            <div style={styles.actionSection}>
              <h4 style={styles.actionLabel}>Arcane Action:</h4>
              <div style={styles.actionBox}>
                {spell.action}
              </div>
            </div>

            {isGuest && (
              <div style={styles.guestBox}>
                <p style={styles.guestWarning}>"Sign in to save your magical history."</p>
              </div>
            )}
          </div>

          <div style={styles.footer}>
            <button style={styles.closeActionBtn} onClick={onClose}>Dismiss</button>
            <button 
              style={executing ? styles.executingBtn : styles.executeBtn} 
              onClick={handleExecute}
              disabled={executing}
            >
              <span style={styles.btnGlow}></span>
              {executing ? 'Incanting...' : 'Cast Spell'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    background: 'rgba(5, 1, 15, 0.9)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10000,
    backdropFilter: 'blur(12px)',
    animation: 'fadeIn 0.4s ease-out',
  },
  modal: {
    background: '#f4ecd8',
    borderRadius: '8px',
    width: '90%',
    maxWidth: '500px',
    position: 'relative',
    boxShadow: '0 0 60px rgba(0,0,0,0.8), 0 0 30px rgba(157, 80, 187, 0.3)',
    overflow: 'hidden',
    animation: 'modalSlideUp 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  },
  parchmentEffect: {
    padding: '40px',
    backgroundImage: 'url("https://www.transparenttextures.com/patterns/handmade-paper.png")',
    border: '20px solid transparent',
    borderImage: 'radial-gradient(#3e2a14 0%, transparent 100%) 1',
  },
  closeBtn: {
    position: 'absolute',
    top: '15px',
    right: '20px',
    background: 'none',
    border: 'none',
    color: '#3e2a14',
    fontSize: '2rem',
    cursor: 'pointer',
    zIndex: 10,
    opacity: 0.5,
    transition: 'opacity 0.3s',
  },
  header: {
    textAlign: 'center',
    marginBottom: '20px',
  },
  category: {
    fontSize: '0.8rem',
    color: '#8b4513',
    textTransform: 'uppercase',
    letterSpacing: '3px',
    fontWeight: '700',
  },
  ornamentLine: {
    width: '60px',
    height: '1px',
    background: 'rgba(62, 42, 20, 0.2)',
    margin: '10px auto 0',
  },
  title: {
    fontSize: '3rem',
    fontFamily: '"Playfair Display", serif',
    color: '#3e2a14',
    textAlign: 'center',
    margin: '0 0 25px 0',
    lineHeight: '1.1',
  },
  content: {
    marginBottom: '30px',
  },
  desc: {
    fontSize: '1.1rem',
    marginBottom: '25px',
    lineHeight: '1.6',
    color: 'rgba(62, 42, 20, 0.8)',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  actionSection: {
    background: 'rgba(62, 42, 20, 0.05)',
    padding: '20px',
    borderRadius: '4px',
    border: '1px dashed rgba(62, 42, 20, 0.2)',
  },
  actionLabel: {
    margin: '0 0 8px 0',
    fontSize: '0.9rem',
    color: '#8b4513',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  actionBox: {
    fontSize: '1.2rem',
    color: '#3e2a14',
    fontFamily: '"Courier New", Courier, monospace',
    fontWeight: 'bold',
  },
  guestBox: {
    marginTop: '25px',
    padding: '10px',
    borderTop: '1px solid rgba(62, 42, 20, 0.1)',
  },
  guestWarning: {
    fontSize: '0.9rem',
    color: '#9d50bb',
    textAlign: 'center',
    fontStyle: 'italic',
    margin: 0,
  },
  footer: {
    display: 'flex',
    justifyContent: 'center',
    gap: '20px',
  },
  closeActionBtn: {
    background: 'transparent',
    color: 'rgba(62, 42, 20, 0.6)',
    border: '1px solid rgba(62, 42, 20, 0.2)',
    padding: '12px 30px',
    fontSize: '0.9rem',
    cursor: 'pointer',
    borderRadius: '4px',
    transition: 'all 0.3s',
  },
  executeBtn: {
    position: 'relative',
    background: '#3e2a14',
    color: '#f4ecd8',
    border: 'none',
    padding: '12px 40px',
    fontSize: '1rem',
    cursor: 'pointer',
    borderRadius: '4px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    overflow: 'hidden',
    transition: 'transform 0.2s',
  },
  executingBtn: {
    background: '#8b4513',
    color: '#f4ecd8',
    border: 'none',
    padding: '12px 40px',
    fontSize: '1rem',
    cursor: 'not-allowed',
    borderRadius: '4px',
    opacity: 0.7,
  },
  btnGlow: {
    position: 'absolute',
    top: 0,
    left: '-100%',
    width: '100%',
    height: '100%',
    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
    animation: 'shimmer 2s infinite',
  }
};

export default SpellModal;
