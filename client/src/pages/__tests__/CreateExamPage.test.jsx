import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import CreateExamPage from '../CreateExamPage';
import MockApiService from '../../services/MockApiService';
import ExamService from '../../services/ExamService';

vi.mock('../../services/MockApiService');
vi.mock('../../services/ExamService');

describe('CreateExamPage Component', () => {
  const mockUser = { id: 1, fullName: 'Test Teacher' };
  const mockOnCancel = vi.fn();
  const mockOnCreated = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(MockApiService.getCoursesByTeacherId).mockReturnValue([
      { id: 1, title: 'React Course' }
    ]);
  });

  it('renders exam creation form', () => {
    render(<CreateExamPage user={mockUser} onCancel={mockOnCancel} onCreated={mockOnCreated} />);
    expect(screen.getByText('Create New Exam')).toBeInTheDocument();
    expect(screen.getByLabelText('Exam Title')).toBeInTheDocument();
  });

  it('allows adding questions and saving the exam', () => {
    // Mock window.alert
    vi.spyOn(window, 'alert').mockImplementation(() => {});

    render(<CreateExamPage user={mockUser} onCancel={mockOnCancel} onCreated={mockOnCreated} />);

    // Fill basic details
    fireEvent.change(screen.getByLabelText('Exam Title'), { target: { value: 'New Test Exam' } });
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Exam Desc' } });

    // Add a question
    fireEvent.change(screen.getByLabelText('Question Text'), { target: { value: 'Is this a test?' } });
    fireEvent.click(screen.getByText(/Add Question to Exam/i));

    // Submit
    fireEvent.click(screen.getByText('Save Exam'));

    expect(ExamService.createExam).toHaveBeenCalledWith(expect.objectContaining({
      title: 'New Test Exam',
      teacherId: mockUser.id
    }));
    expect(mockOnCreated).toHaveBeenCalled();
  });
});
