import { describe, it, expect, vi, beforeEach } from 'vitest';
import LoggerService from '../LoggerService';

describe('LoggerService', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  it('should log info messages', () => {
    LoggerService.info('test info');
    expect(console.log).toHaveBeenCalledWith(expect.stringContaining('[INFO] test info'));
  });

  it('should log error messages with data', () => {
    const data = { err: 'fail' };
    LoggerService.error('test error', data);
    expect(console.log).toHaveBeenCalledWith(expect.stringContaining('[ERROR] test error'), data);
  });
});
