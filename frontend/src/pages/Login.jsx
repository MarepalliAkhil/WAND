import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ButtonBroom from '../components/ButtonBroom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login, setGuest } = useAuth();

  const validateForm = () => {
    if (!email || !password) {
      setError('The vault remains sealed! (Email and password are required)');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('That bird carries no mail! (Invalid email address)');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      const result = await login(email, password);
      if (result.ok) {
        navigate('/home');
      } else {
        setError(result.message || 'Invalid credentials. The vault remains locked.');
      }
    } catch (err) {
      setError('A connection disturbance occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = () => {
    setGuest();
    navigate('/home');
  };

  return (
    <div style={styles.container}>
      <div className="glass-card" style={styles.card}>
        <div style={styles.header}>
          <h2 style={styles.title}>Welcome Back</h2>
          <p style={styles.subtitle}>Enter your credentials to regain access</p>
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
          
          <div style={styles.field}>
            <div style={styles.labelRow}>
              <label style={styles.label}>Password</label>
              <Link to="/forgot-password" style={styles.forgotLink}>Forgot Password?</Link>
            </div>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              style={styles.input} 
              placeholder="••••••••"
              required
            />
          </div>

          {error && <p style={styles.error}>{error}</p>}
          
          <ButtonBroom 
            type="submit" 
            className="btn-primary" 
            style={styles.submitBtn}
            disabled={isLoading}
          >
            {isLoading ? 'Unlocking...' : 'Unlock Vault'}
          </ButtonBroom>
        </form>

        <div style={styles.divider}>
          <span style={styles.dividerLine}></span>
          <span style={styles.dividerText}>OR</span>
          <span style={styles.dividerLine}></span>
        </div>

        <button onClick={handleSkip} style={styles.skipBtn}>Skip (Guest Mode)</button>
        
        <p style={styles.switch}>
          Don't have an account? <Link to="/signup" style={styles.link}>Sign up</Link>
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
  labelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  forgotLink: {
    fontSize: '0.8rem',
    color: 'var(--accent-color)',
    fontWeight: '600',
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
  submitBtn: {
    marginTop: '10px',
    padding: '16px',
    fontSize: '1.1rem',
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    margin: '2rem 0',
    gap: '15px',
  },
  dividerLine: {
    flex: 1,
    height: '1px',
    background: 'var(--glass-border)',
  },
  dividerText: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    fontWeight: '700',
  },
  skipBtn: {
    width: '100%',
    padding: '14px',
    background: 'transparent',
    border: '1px solid var(--glass-border)',
    color: 'var(--text-secondary)',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer',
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

export default Login;
