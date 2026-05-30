import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import RegisterPage from '../RegisterPage';
import NotifyService from '../../services/NotifyService';

vi.mock('../../services/NotifyService');

describe('RegisterPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders registration form', () => {
    render(<RegisterPage />);
    expect(screen.getByRole('heading', { name: /Register/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Full name')).toBeInTheDocument();
  });

  it('submits registration form', () => {
    render(<RegisterPage />);
    
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'John Doe' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'john@doe.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Register/i }));

    expect(NotifyService.info).toHaveBeenCalledWith(
      expect.stringContaining('Register request created for John Doe')
    );
  });
});
