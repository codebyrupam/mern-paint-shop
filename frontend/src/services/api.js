import axios from "axios";

// On Vercel the Backend link comes from VITE_API_URL.
// On your own computer it falls back to the local Backend.
const baseURL =
  import.meta.env.VITE_API_URL || `http://${window.location.hostname}:5000/api`;

const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem("user"));
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

export default api;