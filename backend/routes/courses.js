const express = require('express');
const courseController = require('../controllers/courseController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// All authenticated users can get their courses
router.get('/my-courses', authenticateToken, courseController.getMyCourses);

// PL-only routes
router.get('/all', authenticateToken, authorizeRoles('pl'), courseController.getAllCourses);
router.get('/lecturers', authenticateToken, authorizeRoles('pl'), courseController.getLecturers);
router.post('/', authenticateToken, authorizeRoles('pl'), courseController.createCourse);
router.put('/assign-lecturer', authenticateToken, authorizeRoles('pl'), courseController.assignLecturer);

module.exports = router;