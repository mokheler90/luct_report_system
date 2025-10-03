const express = require('express');
const reportController = require('../controllers/reportController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Lecturer routes
router.post('/', authenticateToken, authorizeRoles('lecturer'), reportController.createReport);
router.get('/my-reports', authenticateToken, authorizeRoles('lecturer'), reportController.getMyReports);

// General routes
router.get('/all', authenticateToken, authorizeRoles('student', 'prl', 'pl'), reportController.getAllReports);
router.get('/search', authenticateToken, reportController.searchReports);
router.get('/:id', authenticateToken, reportController.getReportById);

// Export routes (PRL and PL only)
router.get('/export/excel', authenticateToken, authorizeRoles('prl', 'pl'), reportController.exportToExcel);

module.exports = router;