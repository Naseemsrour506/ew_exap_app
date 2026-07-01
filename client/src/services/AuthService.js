import StorageService from './StorageService';
import ConfigurationService from './ConfigurationService';
import LoggerService from './LoggerService';
import { API_ROOT, TOKEN_KEY } from './apiConfig';

class AuthService {
  // Returns the user object on success, or null on failure.
  static async login(email, password) {
    try {
      const response = await fetch(`${API_ROOT}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        LoggerService.warn(`Login failed: ${data.message || response.status}`);
        return null;
      }

      // Persist the JWT and the user (in the same key/shape the app already expects).
      StorageService.save(TOKEN_KEY, data.token);
      StorageService.save(ConfigurationService.getCurrentUserKey(), data.user);
      LoggerService.info('User logged in');

      return data.user;
    } catch (error) {
      LoggerService.error('Login request failed');
      console.error('Login error:', error);
      return null;
    }
  }

  // Returns { success: true, user } or { success: false, message }.
  // Does not auto-login: the existing UX asks the user to log in after registering.
  static async register(fullName, email, password, role) {
    try {
      const response = await fetch(`${API_ROOT}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fullName,
          fullName,
          email,
          password,
          role,
          type: role,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        LoggerService.warn(`Registration failed: ${data.message || response.status}`);
        return { success: false, message: data.message || 'Registration failed' };
      }

      LoggerService.info('User registered successfully');
      return { success: true, user: data.user };
    } catch (error) {
      LoggerService.error('Registration request failed');
      console.error('Register error:', error);
      return {
        success: false,
        message: 'Could not reach the server. Is the backend running?',
      };
    }
  }

  static getToken() {
    return StorageService.get(TOKEN_KEY);
  }

  // Logout must ALWAYS clear both the user object and the JWT together,
  // so we never leave a partial session behind.
  static logout() {
    StorageService.remove(ConfigurationService.getCurrentUserKey());
    StorageService.remove(TOKEN_KEY);
    LoggerService.info('User logged out');
  }

  // A valid session requires BOTH pieces:
  //   - currentUser: who the user is (drives the UI / role-based pages)
  //   - authToken:   proof of authentication (sent to protected routes later)
  // They are always written together on login and cleared together on logout.
  // If only one of them exists, the session is broken/corrupted (e.g. storage
  // was partially cleared, or an old build left stale data). In that case we
  // must NOT auto-login: we clear whatever remains and report "logged out",
  // so the app starts cleanly on the Login page.
  static getCurrentUser() {
    const user = StorageService.get(ConfigurationService.getCurrentUserKey());
    const token = StorageService.get(TOKEN_KEY);

    if (!user || !token) {
      // Partial state — remove the leftover so we start clean.
      if (user || token) {
        this.logout();
      }
      return null;
    }

    return user;
  }

  static isLoggedIn() {
    return this.getCurrentUser() !== null;
  }
}

export default AuthService;
