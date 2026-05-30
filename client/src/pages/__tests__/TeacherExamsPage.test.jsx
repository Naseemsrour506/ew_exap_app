import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import TeacherExamsPage from '../TeacherExamsPage';
import ExamService from '../../services/ExamService';
import NotifyService from '../../services/NotifyService';

vi.mock('../../services/ExamService');
vi.mock('../../services/NotifyService');

describe('TeacherExamsPage Component', () => {
  const mockUser = { id: 1, fullName: 'Teacher Gadi' };
  const mockOpenCreate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(ExamService.getExamsByTeacherId).mockReturnValue([
      { 
        id: 10, 
        title: 'React Exam', 
        status: 'draft', 
        description: 'D', 
        getQuestionsCount: () => 2,
        registeredCount: 0,
        maxStudents: 10
      }
    ]);
    vi.mocked(ExamService.formatStatus).mockImplementation(s => s);
  });

  it('renders teacher exams list', () => {
    render(<TeacherExamsPage user={mockUser} onOpenCreate={mockOpenCreate} />);
    expect(screen.getByText('Teacher Exams')).toBeInTheDocument();
    expect(screen.getByText('React Exam')).toBeInTheDocument();
  });

  it('calls status change service when button clicked', () => {
    render(<TeacherExamsPage user={mockUser} onOpenCreate={mockOpenCreate} />);
    fireEvent.click(screen.getByText('Scheduled'));
    expect(ExamService.changeExamStatus).toHaveBeenCalledWith(10, 'scheduled');
  });

  it('calls onOpenCreate when button clicked', () => {
    render(<TeacherExamsPage user={mockUser} onOpenCreate={mockOpenCreate} />);
    fireEvent.click(screen.getByText('+ Create New Exam'));
    expect(mockOpenCreate).toHaveBeenCalled();
  });
});
