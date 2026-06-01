import MockApiService from './MockApiService';
import StorageService from './StorageService';
import ConfigurationService from './ConfigurationService';
import LoggerService from './LoggerService';

import Student from '../models/Student';
import Teacher from '../models/Teacher';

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

  static register(fullName, email, password, role) {
    const existingUser = MockApiService.findUserByEmail(email);
    if (existingUser) {
      LoggerService.warn('Registration failed: email already exists');
      return { success: false, message: 'Email already exists' };
    }

    if (!password) {
      return { success: false, message: 'Password is required' };
    }

    const id = Date.now().toString();
    let newUser;

    // New users start with an empty course list. 
    // They can join courses later from the Available Courses page.
    const courseIds = [];

    if (role === 'teacher') {
      newUser = new Teacher(id, fullName, email, password, courseIds);
    } else {
      newUser = new Student(id, fullName, email, password, courseIds);
    }

    MockApiService.addUser(newUser);
    LoggerService.info('User registered successfully');
    return { success: true, user: newUser };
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