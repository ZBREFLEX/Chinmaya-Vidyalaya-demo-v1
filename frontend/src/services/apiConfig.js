const configuredApiBase = import.meta.env.VITE_API_BASE_URL?.trim();

export const API_BASE = (configuredApiBase || (import.meta.env.DEV ? 'http://localhost:5000/api' : '')).replace(/\/$/, '');
export const API_CONFIG_ERROR = 'The backend URL is not configured. Set VITE_API_BASE_URL in Vercel to your deployed backend URL ending in /api, then redeploy.';
