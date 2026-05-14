class StorageService {
  static save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  static get(key) {
    const value = localStorage.getItem(key);

    if (!value) {
      return null;
    }

    return JSON.parse(value);
  }

  static remove(key) {
    localStorage.removeItem(key);
  }
}

export default StorageService;