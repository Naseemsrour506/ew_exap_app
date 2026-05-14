class Course {
  constructor(id, title, description, teacherId, studentIds = []) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.teacherId = teacherId;
    this.studentIds = studentIds;
  }

  getStudentCount() {
    return this.studentIds.length;
  }
}

export default Course;