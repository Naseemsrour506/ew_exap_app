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

isScheduled() {
  return this.status === 'scheduled';
}

isRegistrationOpen() {
  return this.status === 'registration_open';
}

isRegistrationClosed() {
  return this.status === 'registration_closed';
}

isCompleted() {
  return this.status === 'completed';
}}

export default Exam;