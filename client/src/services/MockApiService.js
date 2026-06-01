import { users, courses } from '../data/mockData';

class MockApiService {
  static getUsers() {
    return users;
  }

  static getCourses() {
    return courses;
  }

  static findUserByEmail(email) {
    return users.find((user) => user.email === email);
  }

  static findUserById(id) {
    return users.find((user) => String(user.id) === String(id));
  }

  static addUser(user) {
    users.push(user);
    return user;
  }

  static getCoursesByStudentId(studentId) {
    // Robust course filtering for students
    const filteredByCourse = courses.filter((course) => 
      course.studentIds && course.studentIds.some(id => String(id) === String(studentId))
    );

    const student = this.findUserById(studentId);
    if (student && student.courses) {
      const studentCourseIds = student.courses.map(id => String(id));
      const filteredByStudent = courses.filter(course => 
        studentCourseIds.includes(String(course.id))
      );
      
      const merged = [...filteredByCourse];
      filteredByStudent.forEach(course => {
        if (!merged.find(c => String(c.id) === String(course.id))) {
          merged.push(course);
        }
      });
      return merged;
    }

    return filteredByCourse;
  }

  static getCoursesByTeacherId(teacherId) {
    // Robust course filtering for teachers
    const filteredByCourse = courses.filter((course) => String(course.teacherId) === String(teacherId));
    
    const teacher = this.findUserById(teacherId);
    if (teacher && teacher.courses) {
      const teacherCourseIds = teacher.courses.map(id => String(id));
      const filteredByTeacher = courses.filter(course => 
        teacherCourseIds.includes(String(course.id))
      );
      
      const merged = [...filteredByCourse];
      filteredByTeacher.forEach(course => {
        if (!merged.find(c => String(c.id) === String(course.id))) {
          merged.push(course);
        }
      });
      return merged;
    }

    return filteredByCourse;
  }
}

export default MockApiService;