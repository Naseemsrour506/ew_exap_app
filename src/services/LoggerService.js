class LoggerService {
  static info(message) {
    console.log('[INFO]', message);
  }

  static error(message) {
    console.error('[ERROR]', message);
  }

  static warn(message) {
    console.warn('[WARN]', message);
  }
}

export default LoggerService;