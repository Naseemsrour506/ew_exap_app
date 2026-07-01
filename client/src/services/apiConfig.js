import StorageService from './StorageService';

// Single source of truth for the backend URL.
// Override at build/run time with VITE_API_BASE_URL, otherwise default to local dev.
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

// All REST routes live under /api.
export const API_ROOT = `${API_BASE_URL}/api`;

// localStorage/sessionStorage key for the JWT.
export const TOKEN_KEY = 'authToken';

export function getToken() {
  return StorageService.get(TOKEN_KEY);
}

// Returns an Authorization header when a token exists, otherwise an empty object.
// Spread it into a fetch headers object: { ...authHeaders() }.
// Safe to send even though no route requires it yet (authorization middleware is a later step).
export function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
