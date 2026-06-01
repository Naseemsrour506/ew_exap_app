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

  static joinCourse(userId, courseId) {
    const user = this.findUserById(userId);
    if (!user) return false;

    if (!user.courses) {
      user.courses = [];
    }

    if (!user.courses.includes(courseId)) {
      user.courses.push(courseId);
      
      // Also update the course's studentIds if it's a student
      if (user.role === 'student') {
        const course = courses.find(c => String(c.id) === String(courseId));
        if (course && !course.studentIds.includes(userId)) {
          course.studentIds.push(userId);
        }
      }
      return true;
    }
    return false;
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