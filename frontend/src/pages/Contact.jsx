import React, { useState } from 'react';
import { contactService } from '../services/contactService';
import ButtonBroom from '../components/ButtonBroom';

const Contact = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setStatus({ type: '', text: '' });

    const response = await contactService.submitFeedback(name, email, message, rating);

    if (response.ok) {
      setStatus({ type: 'success', text: response.message });
      setName('');
      setEmail('');
      setMessage('');
      setRating(5);
    } else {
      setStatus({ type: 'error', text: response.message });
    }

    setSending(false);
  };

  return (
    <div style={styles.container}>
      <div className="glass-card" style={styles.card}>
        <div style={styles.headerIcon}>✉️</div>
        <h1 style={styles.title}>Summon the Builders</h1>
        <p style={styles.subtitle}>Send a magical missive to the creators of W.A.N.D.</p>

        {status.text && (
          <div style={status.type === 'success' ? styles.successBox : styles.errorBox}>
            {status.text}
          </div>
        )}

        <form style={styles.form} onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Your Inscription (Name)</label>
            <input
              type="text"
              style={styles.input}
              placeholder="Merlin"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Aura Frequency (Email)</label>
            <input
              type="email"
              style={styles.input}
              placeholder="magus@arcane.io"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Mana Resonance (Rating)</label>
            <div style={styles.starContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  style={{
                    ...styles.star,
                    color: (hoverRating || rating) >= star ? '#FFD700' : 'rgba(255, 255, 255, 0.2)',
                    textShadow: (hoverRating || rating) >= star ? '0 0 10px rgba(255, 215, 0, 0.5)' : 'none',
                    transform: (hoverRating || rating) >= star ? 'scale(1.1)' : 'scale(1)',
                  }}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                >
                  ★
                </span>
              ))}
              <span style={styles.ratingLabel}>{rating}/5 Stars</span>
            </div>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>The Incantation (Message)</label>
            <textarea
              style={{ ...styles.input, minHeight: '120px' }}
              placeholder="What secrets do you wish to share?"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>
          <ButtonBroom
            type="submit"
            className="btn-primary"
            style={sending ? styles.sendingBtn : styles.submitBtn}
            disabled={sending}
          >
            {sending ? 'Transmitting...' : 'Transmit Missive'}
          </ButtonBroom>
        </form>
      </div>
      
      {/* Decorative Sparkles/Particles handled by global CSS or could be added here */}
    </div>
  );
};

const styles = {
  container: {
    flex: 1,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '4rem 2rem',
    background: 'radial-gradient(circle at center, rgba(30, 0, 80, 0.4) 0%, transparent 70%)',
    minHeight: 'calc(100vh - 120px)',
  },
  card: {
    width: '100%',
    maxWidth: '550px',
    textAlign: 'center',
    background: 'rgba(20, 10, 40, 0.6)',
    backdropFilter: 'blur(15px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5), 0 0 20px rgba(138, 43, 226, 0.2)',
    padding: '3rem',
    borderRadius: '24px',
    position: 'relative',
    overflow: 'hidden',
  },
  headerIcon: {
    fontSize: '3rem',
    marginBottom: '1rem',
    filter: 'drop-shadow(0 0 10px var(--accent-color))',
  },
  title: {
    marginBottom: '0.8rem',
    fontSize: '2.8rem',
    fontWeight: '800',
    background: 'linear-gradient(135deg, #fff 0%, #a855f7 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: '-1px',
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: '2.5rem',
    fontSize: '1.1rem',
    lineHeight: '1.6',
  },
  successBox: {
    padding: '16px',
    marginBottom: '24px',
    background: 'rgba(52, 211, 153, 0.1)',
    border: '1px solid rgba(52, 211, 153, 0.5)',
    color: '#34d399',
    borderRadius: '12px',
    fontWeight: '600',
    animation: 'fadeIn 0.5s ease-out',
  },
  errorBox: {
    padding: '16px',
    marginBottom: '24px',
    background: 'rgba(248, 113, 113, 0.1)',
    border: '1px solid rgba(248, 113, 113, 0.5)',
    color: '#f87171',
    borderRadius: '12px',
    fontWeight: '600',
    animation: 'fadeIn 0.5s ease-out',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    textAlign: 'left',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  label: {
    fontSize: '0.95rem',
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
    marginLeft: '4px',
  },
  input: {
    padding: '14px 18px',
    borderRadius: '12px',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    color: 'white',
    fontSize: '1rem',
    resize: 'vertical',
    transition: 'all 0.3s ease',
    outline: 'none',
    '&:focus': {
      border: '1px solid var(--accent-color)',
      background: 'rgba(255, 255, 255, 0.06)',
      boxShadow: '0 0 15px rgba(168, 85, 247, 0.2)',
    }
  },
  starContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 4px',
  },
  star: {
    fontSize: '2rem',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    userSelect: 'none',
  },
  ratingLabel: {
    marginLeft: '15px',
    fontSize: '0.9rem',
    color: 'rgba(255, 255, 255, 0.5)',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  submitBtn: {
    marginTop: '12px',
    padding: '16px',
    fontSize: '1.1rem',
    fontWeight: '700',
    cursor: 'pointer',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #a855f7 0%, #7e22ce 100%)',
    color: 'white',
    border: 'none',
    boxShadow: '0 10px 20px rgba(126, 34, 206, 0.3)',
    transition: 'all 0.3s ease',
  },
  sendingBtn: {
    marginTop: '12px',
    padding: '16px',
    fontSize: '1.1rem',
    fontWeight: '700',
    background: 'rgba(255, 255, 255, 0.1)',
    cursor: 'not-allowed',
    color: 'rgba(255, 255, 255, 0.5)',
    border: 'none',
    borderRadius: '12px',
  }
};

export default Contact;
