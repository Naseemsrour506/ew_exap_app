import MockApiService from './MockApiService';
import { API_ROOT, authHeaders } from './apiConfig';

const API_BASE_URL = `${API_ROOT}/courses`;

class CourseService {
  static async getAllCourses() {
    try {
      const response = await fetch(API_BASE_URL);
      if (!response.ok) return [];
      return await response.json();
    } catch (error) {
      console.error("Error fetching courses:", error);
      return [];
    }
  }

  static async getEnrolledCourses(studentId) {
    const allCourses = await this.getAllCourses();
    return allCourses.filter(c =>
      c.studentIds && c.studentIds.map(id => String(id)).includes(String(studentId))
    );
  }

  // Teacher-only: create a new course. The backend stamps teacher_id from the
  // JWT, so we only send title + description. Route is protected -> send the JWT.
  static async createCourse(title, description) {
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify({ title, description }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Server error: ${response.status}`);
    }

    return await response.json();
  }

  // Real (backend) courses that belong to a given teacher.
  // Used for the Teacher Dashboard course statistics.
  static async getCoursesByTeacherId(teacherId) {
    const allCourses = await this.getAllCourses();
    const safeCourses = Array.isArray(allCourses) ? allCourses : [];
    return safeCourses.filter(c => String(c.teacherId) === String(teacherId));
  }

  static async joinCourse(studentId, courseId) {
    try {
      const response = await fetch(`${API_BASE_URL}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({ studentId, courseId }),
      });

      if (!response.ok) return false;
      const data = await response.json();

      if (data.success) {
        // The backend is the source of truth. We must NOT overwrite the real
        // authenticated user with mock data here (MockApiService.findUserById
        // can return an unrelated seeded mock user whose id collides with the
        // real "s{n}" id, injecting a bogus courses array). Callers reload the
        // courses from the backend after a successful join instead.
        return true;
      }
      return false;
    } catch (error) {
      console.error("Error joining course:", error);
      return false;
    }
  }

  static getTeacherName(teacherId) {
    const teacher = MockApiService.findUserById(teacherId);
    return teacher ? teacher.fullName : 'Unknown Teacher';
  }
}

export default CourseService;
