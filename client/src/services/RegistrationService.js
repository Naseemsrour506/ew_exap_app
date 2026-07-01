import { API_ROOT, authHeaders } from './apiConfig';

const API_BASE_URL = `${API_ROOT}/registrations`;

class RegistrationService {
static async getRegistrationsByStudentId(studentId) {
  try {
    // בונים את כתובת ה-API לפי מזהה הסטודנט.
    // המטרה: להביא מהשרת את כל ההרשמות של הסטודנט הזה.
    const url = `${API_BASE_URL}/student/${studentId}`;

    // הדפסה שעוזרת ב-Debugging:
    // מאפשרת לבדוק לאיזו כתובת בדיוק ה-client פונה.
    console.log("Fetching registrations from:", url);

    // שולחים בקשת GET לשרת.
    // מכיוון שלא ציינו method, ברירת המחדל של fetch היא GET.
    const response = await fetch(url);

    // response.ok בודק אם השרת החזיר סטטוס הצלחה, למשל 200.
    // אם השרת החזיר 404/500 וכו', לא נרצה להפיל את כל הדף.
    if (!response.ok) {
      console.warn(`Server returned status ${response.status} for registrations.`);
      return [];
    }

    // בודקים שהשרת באמת החזיר JSON.
    // זה חשוב כדי למנוע שגיאה כמו: Unexpected token '<'
    // שקורית כאשר מקבלים HTML במקום JSON.
    const contentType = response.headers.get("content-type");

    if (contentType && contentType.indexOf("application/json") !== -1) {
      // קוראים את גוף התשובה מהשרת וממירים אותו לאובייקט/מערך JavaScript.
      // במקרה הזה מצפים לקבל מערך של הרשמות.
      return await response.json();
    } else {
      // אם השרת לא החזיר JSON, נחזיר מערך ריק כדי שהעמוד לא יקרוס.
      console.error("Server did not return JSON for registrations list");
      return [];
    }
  } catch (error) {
    // אם קרתה שגיאה בזמן הקריאה לשרת, למשל server כבוי או בעיית רשת,
    // מדפיסים את השגיאה ומחזירים מערך ריק.
    console.error("Error fetching registrations:", error);
    return [];
  }
}

static async registerForExam(studentId, examId) {
  // async אומר שהפונקציה עושה פעולה אסינכרונית,
  // כלומר פעולה שיכולה לקחת זמן, למשל שליחת בקשה לשרת.
  // לכן בתוך הפונקציה אפשר להשתמש ב-await.

  try {
    const url = API_BASE_URL;

    // כאן בונים את גוף הבקשה — הנתונים שנשלחים לשרת.
    // במקרה הזה אנחנו שולחים מי הסטודנט ולאיזה מבחן הוא רוצה להירשם.
    const body = { studentId, examId };

    console.log("POST Register - URL:", url);
    console.log("POST Register - Body:", body);

    // כאן שולחים בקשת POST לשרת.
    // fetch שולח את הבקשה, ו-response הוא התשובה שחזרה מהשרת.
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify(body),
    });

    // כאן בודקים איזה סוג תשובה השרת החזיר.
    // אנחנו מצפים שהתשובה תהיה JSON.
    const contentType = response.headers.get("content-type");
    const isJson = contentType && contentType.indexOf("application/json") !== -1;

    // response.ok אומר האם השרת החזיר סטטוס הצלחה, למשל 200 או 201.
    // אם response.ok הוא false, זה אומר שהשרת החזיר שגיאה כמו 400, 404 או 500.
    if (!response.ok) {
      if (isJson) {
        // אם השגיאה חזרה כ-JSON, קוראים את הודעת השגיאה מהשרת.
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to register for exam');
      } else {
        // אם קיבלנו 404, זה אומר שהכתובת בשרת לא קיימת.
        if (response.status === 404) {
          throw new Error(`Endpoint not found (404) at ${url}. Check backend routes.`);
        }

        // שגיאת שרת כללית.
        throw new Error(`Server error (${response.status}). Please ensure the backend is running.`);
      }
    }

    // אם הבקשה הצליחה וגם התשובה היא JSON:
    if (isJson) {
      // כאן קוראים את גוף התשובה וממירים אותו ל-JavaScript object.
      const data = await response.json();

      console.log("Registration success response:", data);

      // אם השרת מחזיר אובייקט שבתוכו registration, נחזיר אותו.
      // אם לא, נחזיר את כל data.
      return data.registration || data;
    } else {
      // אם השרת לא החזיר JSON, זו בעיה כי ה-client מצפה ל-JSON.
      throw new Error("Server returned an invalid response format (HTML instead of JSON).");
    }
  } catch (error) {
    // אם הייתה שגיאה בכל אחד מהשלבים, מדפיסים אותה ומעבירים אותה הלאה.
    console.error("Error in RegistrationService.registerForExam:", error);
    throw error;
  }
}

// פונקציית עזר שבודקת אם סטודנט רשום או לא למבחן כלשהו 
  static isStudentRegistered(registrations, examId) {
    if (!Array.isArray(registrations)) return false;
    return registrations.some(r => String(r.examId) === String(examId));
  }
}

export default RegistrationService;
