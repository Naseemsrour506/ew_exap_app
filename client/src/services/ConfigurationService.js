class ConfigurationService {
  static getAppName() {
    return 'Exam Management System';
  }

  static getCurrentUserKey() {
    return 'currentUser';
  }

  static isMockMode() {
    return true;
  }
}

export default ConfigurationService;