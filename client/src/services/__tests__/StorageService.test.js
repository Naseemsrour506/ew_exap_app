import { describe, it, expect, beforeEach, vi } from 'vitest';
import StorageService from '../StorageService';

describe('StorageService', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('should save and retrieve values', () => {
    const data = { name: 'test' };
    StorageService.save('user', data);
    expect(StorageService.get('user')).toEqual(data);
  });

  it('should return null for non-existent keys', () => {
    expect(StorageService.get('missing')).toBeNull();
  });

  it('should remove items', () => {
    StorageService.save('temp', 'value');
    StorageService.remove('temp');
    expect(StorageService.get('temp')).toBeNull();
  });
});
