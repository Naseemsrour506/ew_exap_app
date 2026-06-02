class StorageService {
  static save(key, value) {
    sessionStorage.setItem(key, JSON.stringify(value));
  }

  static get(key) {
    const value = sessionStorage.getItem(key);

    if (!value) {
      return null;
    }

    return JSON.parse(value);
  }

  static remove(key) {
    sessionStorage.removeItem(key);
  }
}

export default StorageService;