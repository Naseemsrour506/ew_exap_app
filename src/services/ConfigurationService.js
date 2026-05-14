class ConfigurationService {
  static getAppName() {
    return 'School Management System';
  }

  static getCurrentUserKey() {
    return 'currentUser';
  }

  static isMockMode() {
    return true;
  }
}

export default ConfigurationService;