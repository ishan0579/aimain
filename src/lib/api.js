const BASE_URL = "https://funwitai.com/api/";

const getToken = () => localStorage.getItem("accessToken");
const getRefreshToken = () => localStorage.getItem("refreshToken");

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

export const refreshAccessToken = async () => {
  try {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: getRefreshToken() }),
    });
    const json = await res.json();
    if (json.success && json.data?.accessToken) {
      localStorage.setItem("accessToken", json.data.accessToken);
      if (json.data.refreshToken) {
        localStorage.setItem("refreshToken", json.data.refreshToken);
      }
      return true;
    }
    return false;
  } catch {
    return false;
  }
};

export const fetchWithAuth = async (url, options = {}) => {
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const headers = {
    ...(isFormData ? { Authorization: `Bearer ${getToken()}` } : authHeaders()),
    ...(options.headers || {}),
  };

  const res = await fetch(url, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      const retryHeaders = {
        ...(isFormData ? { Authorization: `Bearer ${getToken()}` } : authHeaders()),
        ...(options.headers || {}),
      };
      return fetch(url, {
        ...options,
        headers: retryHeaders,
      });
    }
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    window.location.href = "/";
  }

  return res;
};

export const API = {

  auth: {
    login: (identifier, password) => {
      const trimmedIdentifier = identifier.trim();
      const loginKey = trimmedIdentifier.includes("@") ? "email" : "username";
      return fetch(`${BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [loginKey]: trimmedIdentifier, password }),
      });
    },

    logout: (refreshToken) =>
      fetch(`${BASE_URL}/auth/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      }),

    teacherLogin: (email, password) =>
      fetch(`${BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      }),

    registerStudent: (payload) =>
      fetch(`${BASE_URL}/auth/register/student`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),

    registerTeacher: (payload) =>
      fetch(`${BASE_URL}/auth/register/teacher`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
  },

  setup: {
    getSchools: () =>
      fetch(`${BASE_URL}/setup/schools`),

    getGrades: (schoolId) =>
      fetch(`${BASE_URL}/setup/schools/${schoolId}/grades`),

    getGradeGroups: (schoolId) =>
      fetch(`${BASE_URL}/setup/schools/${schoolId}/grade-groups`),

    getClasses: (schoolId, gradeGroupId) =>
      fetch(`${BASE_URL}/setup/schools/${schoolId}/grade-groups/${gradeGroupId}/classes`),

    getBranches: (schoolId) =>
      fetch(`${BASE_URL}/setup/schools/${schoolId}/branches`),

    getBranchGradesClasses: (schoolId, branchId) =>
      fetch(`${BASE_URL}/setup/schools/${schoolId}/branches/${branchId}/grades-classes`),
  },

  // ─── Teacher ────────────────────────────────────────────────
  teacher: {

    // ── Profile ──
    getProfile: () =>
      fetchWithAuth(`${BASE_URL}/teacher/profile`),

    // ── Dashboard ──
    getDashboard: () =>
      fetchWithAuth(`${BASE_URL}/teacher/dashboard`),

    // ── Teaching Assignments (replaces old getClasses) ──
    getTeachingAssignments: (queryString) =>
      fetchWithAuth(`${BASE_URL}/teacher/teaching-assignments${queryString ? `?${queryString}` : ''}`),

    getTeachingAssignmentStudents: (assignmentId, queryString) =>
      fetchWithAuth(`${BASE_URL}/teacher/teaching-assignments/${assignmentId}/students${queryString ? `?${queryString}` : ''}`),

    // ── Keep old getClasses for any legacy usage ──
    getClasses: () =>
      fetchWithAuth(`${BASE_URL}/teacher/teaching-assignments`),

    // ── Keep old getClassStudents pointing to new endpoint ──
    getClassStudents: (assignmentId) =>
      fetchWithAuth(`${BASE_URL}/teacher/teaching-assignments/${assignmentId}/students`),

    // ── Schedule (updated to new endpoints) ──
    getSchedule: (queryString) =>
      fetchWithAuth(`${BASE_URL}/teacher/teaching-assignment-schedules${queryString ? `?${queryString}` : ''}`),

    createScheduleItem: (payload) =>
      fetchWithAuth(`${BASE_URL}/teacher/teaching-assignment-schedules`, {
        method: "POST",
        body: JSON.stringify(payload),
      }),

    updateScheduleItem: (scheduleId, payload) =>
      fetchWithAuth(`${BASE_URL}/teacher/teaching-assignment-schedules/${scheduleId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),

    deleteScheduleItem: (scheduleId) =>
      fetchWithAuth(`${BASE_URL}/teacher/teaching-assignment-schedules/${scheduleId}`, {
        method: "DELETE",
      }),

    // ── Projects ──
   getClassProjects: (classId) =>
  fetchWithAuth(`${BASE_URL}/teacher/classes/${classId}/projects`),

    // getProjectDetails: (projectId) =>
    //   fetchWithAuth(`${BASE_URL}/teacher/projects/${projectId}`),

    getProjectUploads: (queryString) =>
      fetchWithAuth(`${BASE_URL}/teacher/project-uploads${queryString ? `?${queryString}` : ''}`),

    getProjectUploadsByProjectId: (projectId) =>
      fetchWithAuth(`${BASE_URL}/teacher/project-uploads?projectId=${projectId}`),

    reviewProjectUpload: (uploadId, score, grade, teacherFeedback) =>
      fetchWithAuth(`${BASE_URL}/teacher/project-uploads/${uploadId}/review`, {
        method: "PATCH",
        body: JSON.stringify({ score, grade, teacherFeedback }),
      }),

    submitProjectEvaluation: (payload) =>
      fetchWithAuth(`${BASE_URL}/teacher/project-evaluations`, {
        method: "POST",
        body: JSON.stringify(payload),
      }),

    assignProject: (payload) =>
      fetchWithAuth(`${BASE_URL}/teacher/project-assignments`, {
        method: "POST",
        body: JSON.stringify(payload),
      }),

    // ── Unlock Requests ──
    getProjectAssignments: (queryString) =>
      fetchWithAuth(`${BASE_URL}/teacher/project-assignments${queryString ? `?${queryString}` : ''}`),

    requestUnlock: (projectId, classId, reason) =>
      fetchWithAuth(`${BASE_URL}/teacher/unlock-requests`, {
        method: "POST",
        body: JSON.stringify({ projectId, classId, reason }),
      }),

    getUnlockRequests: (queryString) =>
      fetchWithAuth(`${BASE_URL}/teacher/unlock-requests${queryString ? `?${queryString}` : ''}`),

    // ── Export ──
    exportEvaluationScores: (classId) =>
      fetchWithAuth(`${BASE_URL}/teacher/classes/${classId}/evaluation-scores/export`),

    // ── Overview ──
    getClassesOverview: () =>
      fetchWithAuth(`${BASE_URL}/teacher/classes/overview`),

    getProjectsOverview: () =>
      fetchWithAuth(`${BASE_URL}/teacher/projects/overview`),

    getAssessmentsOverview: () =>
      fetchWithAuth(`${BASE_URL}/teacher/assessments/overview`),

    getAssessmentSubmissions: (classId) =>
      fetchWithAuth(`${BASE_URL}/teacher/assessments/submissions?classId=${classId}`),

    // ── Assignments ──
    getAssignments: (queryString) =>
      fetchWithAuth(`${BASE_URL}/teacher/assignments${queryString ? `?${queryString}` : ''}`),

    createAssignment: (payload) =>
      fetchWithAuth(`${BASE_URL}/teacher/assignments`, {
        method: "POST",
        body: JSON.stringify(payload),
      }),

    // ── Certificates ──
    getCertificates: () =>
      fetchWithAuth(`${BASE_URL}/teacher/certificates`),

   

    getEligibleStudents: (classId, projectId, minScore) => {
      const params = new URLSearchParams();
      if (classId) params.set('classId', classId);
      if (projectId) params.set('projectId', projectId);
      if (minScore) params.set('minScore', minScore);
      return fetchWithAuth(`${BASE_URL}/teacher/certificates/eligible?${params.toString()}`);
    },

    issueCertificate: (payload) =>
      fetchWithAuth(`${BASE_URL}/teacher/certificates`, {
        method: "POST",
        body: JSON.stringify(payload),
      }),

    issueBulkCertificates: (payload) =>
      fetchWithAuth(`${BASE_URL}/teacher/certificates/bulk`, {
        method: "POST",
        body: JSON.stringify(payload),
      }),
  },

  // ─── Student ────────────────────────────────────────────────
  student: {
    getProjects: (classId, schoolId) => {
      if (!classId) {
        console.error("❌ getProjects called without classId — this will return wrong data");
      }
      const params = new URLSearchParams();
      if (classId) params.set('classId', classId);
      if (schoolId) params.set('schoolId', schoolId);
      return fetchWithAuth(`${BASE_URL}/student/projects?${params.toString()}`);
    },

    getCurrentProject: () =>
      fetchWithAuth(`${BASE_URL}/student/current-project`),

    getAssessments: () =>
      fetchWithAuth(`${BASE_URL}/student/assessments`),

    getProjectSubmission: (projectId) =>
      fetchWithAuth(`${BASE_URL}/student/projects/${projectId}/submission`),

    submitProject: (projectId) =>
      fetchWithAuth(`${BASE_URL}/student/projects/${projectId}/submit`, {
        method: 'POST',
      }),

      getProjectEvaluation: (projectId) =>
  fetchWithAuth(`${BASE_URL}/student/projects/${projectId}/evaluation`),

    getProjectFeedbackForm: (projectId) =>
      fetchWithAuth(`${BASE_URL}/student/projects/${projectId}/feedback-form`),

    submitProjectFeedback: (projectId, payload) =>
      fetchWithAuth(`${BASE_URL}/student/projects/${projectId}/feedback`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),

    getVideos: () =>
      fetchWithAuth(`${BASE_URL}/student/uploads/videos`),

    getPdfs: () =>
      fetchWithAuth(`${BASE_URL}/student/uploads/pdfs`),

    uploadVideo: (payload) =>
      fetchWithAuth(`${BASE_URL}/student/uploads/videos/file`, {
        method: 'POST',
        body: typeof FormData !== 'undefined' && payload instanceof FormData ? payload : JSON.stringify(payload),
      }),

    uploadPdf: (payload) =>
      fetchWithAuth(`${BASE_URL}/student/uploads/pdfs/file`, {
        method: 'POST',
        body: typeof FormData !== 'undefined' && payload instanceof FormData ? payload : JSON.stringify(payload),
      }),

    // ── Settings ──────────────────────────────────────────────
  getSettings: () =>
  fetchWithAuth(`${BASE_URL}/student/settings`),

updateSettings: (payload) =>
  fetchWithAuth(`${BASE_URL}/student/settings`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  }),

getDashboard: () =>
  fetchWithAuth(`${BASE_URL}/student/dashboard`),

getAssessmentList: () =>
  fetchWithAuth(`${BASE_URL}/student/assessments`),

getAssessmentQuestions: (assessmentId) =>
  fetchWithAuth(`${BASE_URL}/student/assessments/${assessmentId}/questions`),

startAssessment: (assessmentId) =>
  fetchWithAuth(`${BASE_URL}/student/assessments/${assessmentId}/start`, {
    method: 'POST',
  }),

submitAssessment: (assessmentId, payload) =>
  fetchWithAuth(`${BASE_URL}/student/assessments/${assessmentId}/submit`, {
    method: 'POST',
    body: JSON.stringify(payload),
  }),

updateProfile: (payload) =>
  fetchWithAuth(`${BASE_URL}/student/profile`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  }),

updateClass: (payload) =>
  fetchWithAuth(`${BASE_URL}/student/settings`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  }),

getCertificates: () =>
  fetchWithAuth(`${BASE_URL}/student/certificates`),

getCertificateById: (certificateId) =>
  fetchWithAuth(`${BASE_URL}/student/certificates/${certificateId}`),
 getGrades: (queryString) =>
   fetchWithAuth(`${BASE_URL}/student/grades${queryString ? `?${queryString}` : ''}`),
},  // ─── Content ────────────────────────────────────────────────
  content: {
    unlockProject: (projectId, schoolId, classId) =>
      fetchWithAuth(`${BASE_URL}/content/projects/${projectId}/unlock`, {
        method: "PATCH",
        body: JSON.stringify({ schoolId, classId }),
      }),

    rejectUnlockRequest: (requestId, reason) =>
      fetchWithAuth(`${BASE_URL}/content/unlock-requests/${requestId}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ reason }),
      }),
  },

};
