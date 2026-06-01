const API_BASE_URL = "http://localhost:3001/api/registrations";

class RegistrationService {
  static async getRegistrationsByStudentId(studentId) {
    try {
      const url = `${API_BASE_URL}/student/${studentId}`;
      console.log("Fetching registrations from:", url);
      const response = await fetch(url);
      
      if (!response.ok) {
        console.warn(`Server returned status ${response.status} for registrations.`);
        return [];
      }

      const contentType = response.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        return await response.json();
      } else {
        console.error("Server did not return JSON for registrations list");
        return [];
      }
    } catch (error) {
      console.error("Error fetching registrations:", error);
      return [];
    }
  }

  static async registerForExam(studentId, examId) {
    try {
      const url = API_BASE_URL;
      const body = { studentId, examId };
      console.log("POST Register - URL:", url);
      console.log("POST Register - Body:", body);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const contentType = response.headers.get("content-type");
      const isJson = contentType && contentType.indexOf("application/json") !== -1;

      if (!response.ok) {
        if (isJson) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to register for exam');
        } else {
          // Check if it's a 404
          if (response.status === 404) {
            throw new Error(`Endpoint not found (404) at ${url}. Check backend routes.`);
          }
          throw new Error(`Server error (${response.status}). Please ensure the backend is running.`);
        }
      }

      if (isJson) {
        const data = await response.json();
        console.log("Registration success response:", data);
        return data.registration || data;
      } else {
        throw new Error("Server returned an invalid response format (HTML instead of JSON).");
      }
    } catch (error) {
      console.error("Error in RegistrationService.registerForExam:", error);
      throw error;
    }
  }

  static isStudentRegistered(registrations, examId) {
    if (!Array.isArray(registrations)) return false;
    return registrations.some(r => String(r.examId) === String(examId));
  }
}

export default RegistrationService;
