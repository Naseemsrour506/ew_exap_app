class Exam {
  constructor(id, title, description, courseId, teacherId, status = 'draft', questions = []) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.courseId = courseId;
    this.teacherId = teacherId;
    this.status = status;
    this.questions = questions;
  }

  getQuestionsCount() {
    return this.questions.length;
  }

  isPublished() {
    return this.status === 'published';
  }

  isDraft() {
    return this.status === 'draft';
  }

  isClosed() {
    return this.status === 'closed';
  }
}

export default Exam;