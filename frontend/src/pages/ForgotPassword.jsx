import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { forgotPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setIsLoading(true);
    
    try {
      const result = await forgotPassword(email);
      if (result.ok) {
        setMessage('A message has been sent to your bird! (Check your email for the OTP)');
        // Short delay to let user see the message before redirecting
        setTimeout(() => {
          navigate('/verify-otp', { state: { email } });
        }, 2000);
      } else {
        setError(result.message || 'The magic failed. Is the email correct?');
      }
    } catch (err) {
      setError('A mystical error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div className="glass-card" style={styles.card}>
        <div style={styles.header}>
          <h2 style={styles.title}>Recovery Ritual</h2>
          <p style={styles.subtitle}>Enter your email to receive a recovery token</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              style={styles.input} 
              placeholder="wizard@wand.io"
              required
            />
          </div>

          {error && <p style={styles.error}>{error}</p>}
          {message && <p style={styles.success}>{message}</p>}
          
          <button 
            type="submit" 
            className="btn-primary" 
            style={styles.submitBtn}
            disabled={isLoading}
          >
            {isLoading ? 'Chanting...' : 'Request Verification Token'}
          </button>
        </form>

        <p style={styles.switch}>
          Remembered your password? <Link to="/login" style={styles.link}>Go back</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '4rem 2rem',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 'calc(100vh - 120px)',
  },
  card: {
    width: '100%',
    maxWidth: '450px',
    animation: 'modalSlideUp 0.6s ease-out',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2.5rem',
  },
  title: {
    fontSize: '2.2rem',
    background: 'linear-gradient(135deg, #fff, var(--accent-color))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '0.5rem',
  },
  subtitle: {
    color: 'var(--text-secondary)',
    fontSize: '1rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  input: {
    padding: '14px',
    borderRadius: '12px',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--glass-border)',
    color: 'white',
    fontSize: '1rem',
    outline: 'none',
  },
  error: {
    color: 'var(--error-color)',
    fontSize: '0.9rem',
    textAlign: 'center',
    padding: '10px',
    background: 'rgba(255, 77, 77, 0.1)',
    borderRadius: '8px',
  },
  success: {
    color: 'var(--success-color)',
    fontSize: '0.9rem',
    textAlign: 'center',
    padding: '10px',
    background: 'rgba(77, 255, 136, 0.1)',
    borderRadius: '8px',
  },
  submitBtn: {
    marginTop: '10px',
    padding: '16px',
    fontSize: '1rem',
    letterSpacing: '1px',
  },
  switch: {
    marginTop: '2rem',
    textAlign: 'center',
    fontSize: '0.95rem',
    color: 'var(--text-secondary)',
  },
  link: {
    color: 'var(--accent-color)',
    fontWeight: '700',
    marginLeft: '5px',
    textDecoration: 'underline',
  }
};

export default ForgotPassword;
