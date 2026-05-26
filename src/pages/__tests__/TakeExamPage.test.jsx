import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import TakeExamPage from '../TakeExamPage';
import ResultService from '../../services/ResultService';

vi.mock('../../services/ResultService');

describe('TakeExamPage Component', () => {
  const mockUser = { id: 2, fullName: 'Test Student' };
  const mockExam = {
    id: 1,
    title: 'Unit Test Exam',
    description: 'Testing 123',
    questions: [
      { id: 10, text: 'What is 1+1?', options: ['1', '2'], correctAnswerIndex: 1 }
    ]
  };
  const mockOnFinish = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders exam details and questions', () => {
    render(<TakeExamPage exam={mockExam} user={mockUser} onFinish={mockOnFinish} />);
    expect(screen.getByText(/Taking Exam: Unit Test Exam/i)).toBeInTheDocument();
    expect(screen.getByText('What is 1+1?')).toBeInTheDocument();
  });

  it('calculates score and saves result on submit', () => {
    render(<TakeExamPage exam={mockExam} user={mockUser} onFinish={mockOnFinish} />);
    
    // Select correct answer (index 1 which is "2")
    const correctOption = screen.getByLabelText('2');
    fireEvent.click(correctOption);
    
    fireEvent.click(screen.getByRole('button', { name: /Submit Exam/i }));

    expect(ResultService.saveResult).toHaveBeenCalledWith(
      mockUser.id,
      mockExam.id,
      1, // score
      1, // total questions
      { 10: 1 } // answers map
    );
    expect(mockOnFinish).toHaveBeenCalled();
  });
});
