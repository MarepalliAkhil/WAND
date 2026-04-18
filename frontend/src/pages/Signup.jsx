import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ButtonBroom from '../components/ButtonBroom';

const Signup = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    countryCode: '+1',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { register, setGuest } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    const { firstName, lastName, email, phone, password, confirmPassword } = formData;
    
    if (!firstName || !lastName || !email || !phone || !password || !confirmPassword) {
      setError('The scroll is incomplete! (All fields are required)');
      return false;
    }

    if (password !== confirmPassword) {
      setError('Spells do not match! (Passwords must be identical)');
      return false;
    }

    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    if (password.length < 8 || !hasLetter || !hasNumber) {
      setError('Your mana core is weak! (Password must be at least 8 characters and contain letters and numbers)');
      return false;
    }

    // Simple email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('That bird carries no mail! (Invalid email address)');
      return false;
    }

    // Phone parsing basic check (digits and spaces mainly)
    const phoneRegex = /^[\d\s\-]+$/;
    if (!phoneRegex.test(phone)) {
      setError('Invalid phone number format. Please use only numbers, spaces, or hyphens.');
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
      // Mapping to the keys the backend likely expects
      // Combining the country code with the phone number during submission for the full phone field,
      // but also sending country_code separately to be stored in the DB as requested.
      const combinedPhone = `${formData.countryCode} ${formData.phone.trim()}`;
      
      const result = await register({
        first_name: formData.firstName,
        middle_name: formData.middleName,
        last_name: formData.lastName,
        email: formData.email,
        country_code: formData.countryCode,
        phone: combinedPhone,
        password: formData.password,
        confirm_password: formData.confirmPassword
      });
      
      if (result.ok) {
        navigate('/login');
      } else {
        setError(result.message || 'The ritual failed. Try again.');
      }
    } catch (err) {
      setError('A magical disturbance occurred. Please try again later.');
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
          <h2 style={styles.title}>Join the Covenant</h2>
          <p style={styles.subtitle}>Begin your journey into the arcane arts</p>
        </div>
        
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>First Name</label>
              <input 
                name="firstName"
                type="text" 
                value={formData.firstName} 
                onChange={handleChange} 
                style={styles.input} 
                placeholder="Albus"
                required
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Middle Name</label>
              <input 
                name="middleName"
                type="text" 
                value={formData.middleName} 
                onChange={handleChange} 
                style={styles.input} 
                placeholder="Percival"
              />
            </div>
          </div>
          
          <div style={styles.field}>
            <label style={styles.label}>Last Name</label>
            <input 
              name="lastName"
              type="text" 
              value={formData.lastName} 
              onChange={handleChange} 
              style={styles.input} 
              placeholder="Wulfric Brian Dumbledore"
              required
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Email Address</label>
            <input 
              name="email"
              type="email" 
              value={formData.email} 
              onChange={handleChange} 
              style={styles.input} 
              placeholder="headmaster@hogwarts.edu"
              required
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Phone Number</label>
            <div style={styles.phoneContainer}>
              <select 
                name="countryCode" 
                value={formData.countryCode} 
                onChange={handleChange}
                style={styles.countrySelect}
              >
                <option value="+1" style={styles.option}>+1 (USA)</option>
                <option value="+44" style={styles.option}>+44 (UK)</option>
                <option value="+49" style={styles.option}>+49 (Germany)</option>
                <option value="+61" style={styles.option}>+61 (Australia)</option>
                <option value="+81" style={styles.option}>+81 (Japan)</option>
                <option value="+91" style={styles.option}>+91 (India)</option>
              </select>
              <input 
                name="phone"
                type="tel" 
                value={formData.phone} 
                onChange={handleChange} 
                style={{...styles.input, flex: 1}} 
                placeholder="7700 900077"
                required
              />
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Password</label>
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
              <label style={styles.label}>Confirm Password</label>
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
          </div>

          {error && <p style={styles.error}>{error}</p>}
          
          <ButtonBroom 
            type="submit" 
            className="btn-primary" 
            style={styles.submitBtn}
            disabled={isLoading}
          >
            {isLoading ? 'Chanting Incantations...' : 'Initiate Ritual'}
          </ButtonBroom>
        </form>

        <div style={styles.divider}>
          <span style={styles.dividerLine}></span>
          <span style={styles.dividerText}>OR</span>
          <span style={styles.dividerLine}></span>
        </div>

        <button onClick={handleSkip} style={styles.skipBtn}>Enter as Guest</button>
        
        <p style={styles.switch}>
          Already an initiate? <Link to="/login" style={styles.link}>Sign in</Link>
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
    maxWidth: '550px',
    animation: 'modalSlideUp 0.6s ease-out',
    boxShadow: '0 0 40px rgba(157, 80, 187, 0.2)',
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
    letterSpacing: '1px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  phoneContainer: {
    display: 'flex',
    gap: '10px',
  },
  label: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  input: {
    padding: '14px',
    borderRadius: '12px',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--glass-border)',
    color: 'white',
    fontSize: '1rem',
    transition: 'var(--transition)',
    outline: 'none',
  },
  countrySelect: {
    padding: '14px',
    paddingRight: '10px',
    borderRadius: '12px',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--glass-border)',
    color: 'white',
    fontSize: '1rem',
    outline: 'none',
    cursor: 'pointer',
    width: '35%',
    transition: 'var(--transition)',
  },
  option: {
    background: '#1a1a2e',
    color: 'white',
  },
  error: {
    color: 'var(--error-color)',
    fontSize: '0.9rem',
    textAlign: 'center',
    padding: '10px',
    background: 'rgba(255, 77, 77, 0.1)',
    borderRadius: '8px',
    border: '1px solid rgba(255, 77, 77, 0.2)',
  },
  submitBtn: {
    marginTop: '10px',
    padding: '16px',
    fontSize: '1.1rem',
    letterSpacing: '1px',
    cursor: 'pointer',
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
    transition: 'all 0.3s ease',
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

export default Signup;

