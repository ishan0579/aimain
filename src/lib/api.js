const BASE_URL = "http://localhost:5000/api";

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
  const res = await fetch(url, {
    ...options,
    headers: { ...authHeaders(), ...(options.headers || {}) },
  });

  if (res.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return fetch(url, {
        ...options,
        headers: { ...authHeaders(), ...(options.headers || {}) },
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
    teacherLogin: (email, password) =>
      fetch(`${BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      }),
  },

  // ─── Teacher ────────────────────────────────────────────────
  teacher: {
    getClasses: () =>
      fetchWithAuth(`${BASE_URL}/teacher/classes`),

    getClassProjects: (classId) =>
      fetchWithAuth(`${BASE_URL}/teacher/classes/${classId}/projects`),

    requestUnlock: (projectId, classId, reason) =>
      fetchWithAuth(`${BASE_URL}/teacher/unlock-requests`, {
        method: "POST",
        body: JSON.stringify({ projectId, classId, reason }),
      }),
  },

  // ─── Content ────────────────────────────────────────────────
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