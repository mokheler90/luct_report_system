import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
};

// Reports API
export const reportsAPI = {
  create: (reportData) => api.post('/reports', reportData),
  getMyReports: () => api.get('/reports/my-reports'),
  getAllReports: () => api.get('/reports/all'),
  searchReports: (searchTerm) => api.get(`/reports/search?search=${encodeURIComponent(searchTerm)}`),
  getReportById: (id) => api.get(`/reports/${id}`),
  exportToExcel: () => api.get('/reports/export/excel', { responseType: 'blob' }),
};

// Courses API
export const coursesAPI = {
  getMyCourses: () => api.get('/courses/my-courses'),
  getAllCourses: () => api.get('/courses/all'),
  getLecturers: () => api.get('/courses/lecturers'),
  createCourse: (courseData) => api.post('/courses', courseData),
  assignLecturer: (assignmentData) => api.put('/courses/assign-lecturer', assignmentData),
};

// Ratings API
export const ratingsAPI = {
  addRating: (ratingData) => api.post('/ratings', ratingData),
  updateRating: (ratingData) => api.put('/ratings', ratingData),
  getReportRatings: (reportId) => api.get(`/ratings/report/${reportId}`),
  getAverageRating: (reportId) => api.get(`/ratings/report/${reportId}/average`),
};

// Monitoring API
export const monitoringAPI = {
  getMonitoringData: () => api.get('/monitoring'),
  getAttendanceTrends: () => api.get('/monitoring/attendance-trends'),
  getRatingTrends: () => api.get('/monitoring/rating-trends'),
};

export default api;