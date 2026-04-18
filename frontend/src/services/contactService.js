const API_URL = 'http://127.0.0.1:5000/api';

export const contactService = {
  async submitFeedback(name, email, message, rating) {
    try {
      const response = await fetch(`${API_URL}/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, message, rating })
      });
      
      const data = await response.json();
      return { ok: response.ok, message: data.message || 'Unknown network error' };
    } catch (err) {
      console.error('Contact Service Error:', err);
      return { ok: false, message: 'Could not connect to the backend server.' };
    }
  }
};
