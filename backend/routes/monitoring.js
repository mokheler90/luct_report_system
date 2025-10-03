const express = require('express');
const monitoringController = require('../controllers/monitoringController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, monitoringController.getMonitoringData);
router.get('/attendance-trends', authenticateToken, monitoringController.getAttendanceTrends);
router.get('/rating-trends', authenticateToken, monitoringController.getRatingTrends);

module.exports = router;