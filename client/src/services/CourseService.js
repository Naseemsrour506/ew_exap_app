import MockApiService from './MockApiService';
import StorageService from './StorageService';
import ConfigurationService from './ConfigurationService';

const API_BASE_URL = "http://localhost:3001/api/courses";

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
    // Currently we filter on client using MockApiService for speed, 
    // but we could also add a backend route for this.
    return MockApiService.getCoursesByStudentId(studentId);
  }

  static async joinCourse(studentId, courseId) {
    try {
      const response = await fetch(`${API_BASE_URL}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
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
