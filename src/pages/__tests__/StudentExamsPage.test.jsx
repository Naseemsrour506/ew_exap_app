import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import StudentExamsPage from '../StudentExamsPage';
import ExamService from '../../services/ExamService';
import MockApiService from '../../services/MockApiService';

vi.mock('../../services/ExamService');
vi.mock('../../services/MockApiService');

describe('StudentExamsPage Component', () => {
  const mockUser = { id: 2, fullName: 'Student Naseem' };
  const mockOnBeginExam = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(MockApiService.getCoursesByStudentId).mockReturnValue([
      { id: 101, title: 'JS 101' }
    ]);
    vi.mocked(ExamService.getAvailableExamsForStudent).mockReturnValue([
      { 
        id: 1, 
        title: 'JS Quiz', 
        courseId: 101, 
        status: 'registration_open', 
        description: 'Quiz',
        getQuestionsCount: () => 5,
        isFull: () => false,
        registeredCount: 0,
        maxStudents: 30
      }
    ]);
    vi.mocked(ExamService.formatStatus).mockImplementation(s => s);
  });

  it('renders available exams for student', () => {
    render(<StudentExamsPage user={mockUser} onBeginExam={mockOnBeginExam} />);
    expect(screen.getByText('Student Exams')).toBeInTheDocument();
    expect(screen.getByText('JS Quiz')).toBeInTheDocument();
    expect(screen.getByText('(JS 101)')).toBeInTheDocument();
  });

  it('calls onBeginExam when button clicked', () => {
    render(<StudentExamsPage user={mockUser} onBeginExam={mockOnBeginExam} />);
    fireEvent.click(screen.getByText('Begin Exam'));
    expect(mockOnBeginExam).toHaveBeenCalled();
  });

  it('disables button when exam is full', () => {
    vi.mocked(ExamService.getAvailableExamsForStudent).mockReturnValue([
      { 
        id: 1, 
        title: 'Full Quiz', 
        courseId: 101, 
        status: 'registration_open', 
        description: 'Quiz',
        getQuestionsCount: () => 5,
        isFull: () => true,
        registeredCount: 30,
        maxStudents: 30
      }
    ]);

    render(<StudentExamsPage user={mockUser} onBeginExam={mockOnBeginExam} />);
    const button = screen.getByRole('button', { name: /Exam Full/i });
    expect(button).toBeDisabled();
  });
});
