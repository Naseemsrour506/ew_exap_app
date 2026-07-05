import MockApiService from './MockApiService';
import StorageService from './StorageService';
import ConfigurationService from './ConfigurationService';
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
        // Also update the client-side mock data to stay in sync during session
        MockApiService.joinCourse(studentId, courseId);
        
        // Update session storage
        const currentUser = StorageService.get(ConfigurationService.getCurrentUserKey());
        if (currentUser && String(currentUser.id) === String(studentId)) {
          const updatedUser = MockApiService.findUserById(studentId);
          StorageService.save(ConfigurationService.getCurrentUserKey(), updatedUser);
        }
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
