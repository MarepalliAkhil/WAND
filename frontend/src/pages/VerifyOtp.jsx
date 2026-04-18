import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const VerifyOtp = () => {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { verifyOtp } = useAuth();
  
  const email = location.state?.email || '';

  useEffect(() => {
    if (!email) {
      navigate('/forgot-password');
    }
  }, [email, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      const result = await verifyOtp(email, otp);
      if (result.ok) {
        navigate('/reset-password', { state: { email, otp } });
      } else {
        setError(result.message || 'The token is invalid or has expired.');
      }
    } catch (err) {
      setError('A magical disturbance occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div className="glass-card" style={styles.card}>
        <div style={styles.header}>
          <h2 style={styles.title}>Validate Token</h2>
          <p style={styles.subtitle}>Enter the secret code sent to <strong>{email}</strong></p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Verification Code (OTP)</label>
            <input 
              type="text" 
              value={otp} 
              onChange={(e) => setOtp(e.target.value)} 
              style={styles.input} 
              placeholder="123456"
              maxLength={6}
              required
            />
          </div>

          {error && <p style={styles.error}>{error}</p>}
          
          <button 
            type="submit" 
            className="btn-primary" 
            style={styles.submitBtn}
            disabled={isLoading}
          >
            {isLoading ? 'Verifying...' : 'Validate Ritual'}
          </button>
        </form>

        <p style={styles.switch}>
          Didn't receive the token? <Link to="/forgot-password" style={styles.link}>Try again</Link>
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
    lineHeight: '1.5',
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
    padding: '16px',
    borderRadius: '12px',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--glass-border)',
    color: 'white',
    fontSize: '1.5rem',
    textAlign: 'center',
    letterSpacing: '8px',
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
  submitBtn: {
    marginTop: '10px',
    padding: '16px',
    fontSize: '1.1rem',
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

export default VerifyOtp;
