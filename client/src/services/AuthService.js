import MockApiService from './MockApiService';
import StorageService from './StorageService';
import ConfigurationService from './ConfigurationService';
import LoggerService from './LoggerService';

class AuthService {
  static login(email, password) {
    const user = MockApiService.findUserByEmail(email);

    if (!user) {
      LoggerService.warn('Login failed: user not found');
      return null;
    }

    if (user.password !== password) {
      LoggerService.warn('Login failed: wrong password');
      return null;
    }

    StorageService.save(ConfigurationService.getCurrentUserKey(), user);
    LoggerService.info('User logged in');

    return user;
  }

  static logout() {
    StorageService.remove(ConfigurationService.getCurrentUserKey());
    LoggerService.info('User logged out');
  }

  static getCurrentUser() {
    return StorageService.get(ConfigurationService.getCurrentUserKey());
  }

  static isLoggedIn() {
    return this.getCurrentUser() !== null;
  }
}

export default AuthService;