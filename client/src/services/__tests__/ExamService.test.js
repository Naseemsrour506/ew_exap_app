import { describe, it, expect } from 'vitest';
import ExamService from '../ExamService';

describe('ExamService', () => {
  it('should filter exams by teacher ID', async () => {
    const teacherId = 1;
    const exams = await ExamService.getExamsByTeacherId(teacherId);
    
    // Check if all returned exams belong to this teacher
    const allBelongToTeacher = exams.every(exam => exam.teacherId === teacherId);
    expect(allBelongToTeacher).toBe(true);
  });

  it('should format status strings correctly', () => {
    expect(ExamService.formatStatus('registration_open')).toBe('Registration Open');
    expect(ExamService.formatStatus('completed')).toBe('Completed');
    expect(ExamService.formatStatus('unknown')).toBe('unknown');
  });
});
