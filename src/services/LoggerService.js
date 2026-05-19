class LoggerService {
  constructor() {
    this.levels = {
      INFO: "INFO",
      WARN: "WARN",
      ERROR: "ERROR",
      DEBUG: "DEBUG",
    };
  }

  /**
   * Main log function.
   *
   * @param {string} level - Log level.
   * @param {string} message - Main log message.
   * @param {any} data - Optional metadata or object to log.
   * @private
   */
  _log(level, message, data = null) {
    const timestamp = new Date().toISOString();
    const formattedMessage = `[${timestamp}] [${level}] ${message}`;

    if (data) {
      console.log(formattedMessage, data);
    } else {
      console.log(formattedMessage);
    }
  }

  /**
   * Logs an informational message.
   *
   * @param {string} message
   * @param {any} data
   */
  info(message, data = null) {
    this._log(this.levels.INFO, message, data);
  }

  /**
   * Logs a warning message.
   *
   * @param {string} message
   * @param {any} data
   */
  warn(message, data = null) {
    this._log(this.levels.WARN, message, data);
  }

  /**
   * Logs an error message.
   *
   * @param {string} message
   * @param {any} data
   */
  error(message, data = null) {
    this._log(this.levels.ERROR, message, data);
  }

  /**
   * Logs a debug message.
   *
   * @param {string} message
   * @param {any} data
   */
  debug(message, data = null) {
    this._log(this.levels.DEBUG, message, data);
  }
}

export default new LoggerService();