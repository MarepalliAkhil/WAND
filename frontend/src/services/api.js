import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api",
});

// Request interceptor for security
API.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('token');
    const isGuest = sessionStorage.getItem('guest') === 'true';

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    if (isGuest) {
      config.headers['X-Guest-Access'] = 'true';
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Fetches all available spells from the backend repository.
 */
export const fetchSpells = async () => {
  const response = await API.get("/spells");
  return response.data;
};

/**
 * Communicates a spell execution request to the Flask backend.
 */
export const executeSpell = async (spellName, parameter = null) => {
  const response = await API.post("/execute-spell", {
    spell: spellName,
    parameter: parameter,
  });
  return response.data;
};

export const episkey = () => {
  sessionStorage.clear();
};

export default API;
