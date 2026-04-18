import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../styles/Navbar.css';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const showAuthButtons = !user;

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsOpen(false);
  };

  const closeMenu = () => setIsOpen(false);

  return (
    <nav className="navbar">
      <div className="nav-left">
        <Link to="/home" className="nav-brand" onClick={closeMenu}>
          <img src="/wand_logo.png" alt="W.A.N.D. Logo" className="brand-logo" />
          <h2 className="brand-text">W.A.N.D.</h2>
        </Link>
      </div>

      <button className="menu-toggle" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <X size={28} /> : <Menu size={28} />}
      </button>

      <div className={`nav-links ${isOpen ? 'open' : ''}`}>
        <Link to="/home" className={`nav-link ${location.pathname === '/home' ? 'active' : ''}`} onClick={closeMenu}>Home</Link>
        {user && <Link to="/spellbook" className={`nav-link ${location.pathname === '/spellbook' ? 'active' : ''}`} onClick={closeMenu}>Spell Book</Link>}
        {user && <Link to="/history" className={`nav-link ${location.pathname === '/history' ? 'active' : ''}`} onClick={closeMenu}>History</Link>}
        {user && <Link to="/profile" className={`nav-link ${location.pathname === '/profile' ? 'active' : ''}`} onClick={closeMenu}>Profile</Link>}
        <Link to="/contact" className={`nav-link ${location.pathname === '/contact' ? 'active' : ''}`} onClick={closeMenu}>Contact</Link>

        {showAuthButtons ? (
          <div className="user-section">
            <Link to="/login" className="nav-link" onClick={closeMenu}>Login</Link>
            <Link to="/signup" className="nav-link signup-nav-btn" onClick={closeMenu}>Signup</Link>
          </div>
        ) : (
          <div className="user-section">
            <span className="user-badge">{user.first_name}</span>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;