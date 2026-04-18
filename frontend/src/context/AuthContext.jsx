import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isGuest, setIsGuest] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = authService.getCurrentUser();
    const guestStatus = authService.isGuest();
    
    if (savedUser) {
      setUser(savedUser);
    }
    
    setIsGuest(guestStatus);
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const result = await authService.login(email, password);
    if (result.ok) {
      setUser(result.user);
      setIsGuest(false);
    }
    return result;
  };

  const register = async (userData) => {
    const result = await authService.register(userData);
    return result;
  };

  const forgotPassword = async (email) => {
    return await authService.forgotPassword(email);
  };

  const verifyOtp = async (email, otp) => {
    return await authService.verifyOtp(email, otp);
  };

  const resetPassword = async (email, otp, newPassword) => {
    return await authService.resetPassword(email, otp, newPassword);
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setIsGuest(false);
  };

  const setGuest = () => {
    authService.setGuest();
    setIsGuest(true);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ 
      user, isGuest, loading, login, register, logout, setGuest,
      forgotPassword, verifyOtp, resetPassword 
    }}>
      {children}
    </AuthContext.Provider>
  );
};


export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
