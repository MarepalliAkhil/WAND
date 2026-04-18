import API from './api';

export const authService = {
  async login(email, password) {
    try {
      // POST /api/login — validated via check_password_hash
      const response = await API.post('/login', { email, password });
      const { token, user, message } = response.data;
      
      sessionStorage.setItem('token', token);
      sessionStorage.setItem('user', JSON.stringify(user));
      sessionStorage.removeItem('guest');
      
      return { ok: true, user, token, message };
    } catch (error) {
      return { 
        ok: false, 
        message: error.response?.data?.message || 'Invalid email or password' 
      };
    }
  },

  async register(userData) {
    try {
      // POST /api/signup — canonical registration endpoint
      const response = await API.post('/signup', userData);
      const { token, user, message } = response.data;
      
      sessionStorage.setItem('token', token);
      sessionStorage.setItem('user', JSON.stringify(user));
      sessionStorage.removeItem('guest');
      
      return { ok: true, user, token, message };
    } catch (error) {
      return { 
        ok: false, 
        message: error.response?.data?.message || 'Registration failed' 
      };
    }
  },

  async forgotPassword(email) {
    try {
      const response = await API.post('/auth/forgot-password', { email });
      return { ok: true, ...response.data };
    } catch (error) {
      return { 
        ok: false, 
        message: error.response?.data?.message || 'Failed to send OTP' 
      };
    }
  },

  async verifyOtp(email, otp) {
    try {
      const response = await API.post('/auth/verify-otp', { email, otp });
      return { ok: true, ...response.data };
    } catch (error) {
      return { 
        ok: false, 
        message: error.response?.data?.message || 'Invalid OTP' 
      };
    }
  },

  async resetPassword(email, otp, newPassword) {
    try {
      const response = await API.post('/auth/reset-password', { email, otp, new_password: newPassword });
      return { ok: true, ...response.data };
    } catch (error) {
      return { 
        ok: false, 
        message: error.response?.data?.message || 'Password reset failed' 
      };
    }
  },

  setGuest() {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    sessionStorage.setItem('guest', 'true');
  },

  isGuest() {
    return sessionStorage.getItem('guest') === 'true';
  },

  logout() {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('guest');
  },

  getCurrentUser() {
    const userStr = sessionStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  getToken() {
    return sessionStorage.getItem('token');
  }
};

