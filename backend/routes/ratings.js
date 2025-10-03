const express = require('express');
const ratingController = require('../controllers/ratingController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticateToken, ratingController.addRating);
router.put('/', authenticateToken, ratingController.updateRating);
router.get('/report/:report_id', authenticateToken, ratingController.getReportRatings);
router.get('/report/:report_id/average', authenticateToken, ratingController.getAverageRating);

module.exports = router;