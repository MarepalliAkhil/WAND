import { authService } from './authService';

const API_URL = 'http://127.0.0.1:5000/api';

export const historyService = {
  async getHistory() {
    if (authService.isGuest()) {
      return [];
    }

    const token = authService.getToken();
    if (!token) return [];

    const response = await fetch(`${API_URL}/history`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      console.error('Failed to fetch history');
      return [];
    }

    return await response.json();
  },

  async addHistory(spell, action) {
    if (authService.isGuest()) {
      // Guest mode - do not save history
      return null;
    }

    const token = authService.getToken();
    if (!token) return null;

    const response = await fetch(`${API_URL}/history`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ spell, action })
    });

    if (!response.ok) {
      console.error('Failed to add history');
      return null;
    }

    return await response.json();
  },

  async clearHistory() {
    if (authService.isGuest()) return null;
    const token = authService.getToken();
    if (!token) return null;

    const response = await fetch(`${API_URL}/history`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      console.error('Failed to clear history');
      return null;
    }

    return await response.json();
  }
};
