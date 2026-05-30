import { describe, it, expect } from 'vitest';
import Exam from '../Exam';
import Question from '../Question';

describe('Exam Model', () => {
  it('should return true when the exam is full', () => {
    const exam = new Exam(1, 'Test Exam', 'Desc', 1, 1, 'registration_open', [], 10, 10);
    expect(exam.isFull()).toBe(true);
  });

  it('should return the correct number of questions', () => {
    const questions = [
      new Question(1, 'Q1', ['A', 'B'], 0),
      new Question(2, 'Q2', ['C', 'D'], 1)
    ];
    const exam = new Exam(1, 'Test Exam', 'Desc', 1, 1, 'draft', questions);
    expect(exam.getQuestionsCount()).toBe(2);
  });
});
