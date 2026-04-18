import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ResetPassword = () => {
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { resetPassword } = useAuth();
  
  const email = location.state?.email || '';
  const otp = location.state?.otp || '';

  useEffect(() => {
    if (!email || !otp) {
      navigate('/forgot-password');
    }
  }, [email, otp, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    if (formData.password !== formData.confirmPassword) {
      setError('The runes do not match! (Passwords must be identical)');
      return false;
    }
    if (formData.password.length < 8) {
      setError('Mana core is too small! (Password must be at least 8 characters)');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    try {
      const result = await resetPassword(email, otp, formData.password);
      if (result.ok) {
        setMessage('Your access has been restored! Redirecting to the gates...');
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        setError(result.message || 'The ritual to reset failed.');
      }
    } catch (err) {
      setError('A connection disturbance occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div className="glass-card" style={styles.card}>
        <div style={styles.header}>
          <h2 style={styles.title}>Forge New Key</h2>
          <p style={styles.subtitle}>Create a new secret password for your account</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>New Password</label>
            <input 
              name="password"
              type="password" 
              value={formData.password} 
              onChange={handleChange} 
              style={styles.input} 
              placeholder="••••••••"
              required
            />
          </div>
          
          <div style={styles.field}>
            <label style={styles.label}>Confirm New Password</label>
            <input 
              name="confirmPassword"
              type="password" 
              value={formData.confirmPassword} 
              onChange={handleChange} 
              style={styles.input} 
              placeholder="••••••••"
              required
            />
          </div>

          {error && <p style={styles.error}>{error}</p>}
          {message && <p style={styles.success}>{message}</p>}
          
          <button 
            type="submit" 
            className="btn-primary" 
            style={styles.submitBtn}
            disabled={isLoading || message}
          >
            {isLoading ? 'Forging...' : 'Seal New Password'}
          </button>
        </form>

        <p style={styles.switch}>
          Changed your mind? <Link to="/login" style={styles.link}>Go to Login</Link>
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

export default ResetPassword;
