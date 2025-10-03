const db = require('../config/database');

const ratingController = {
    // Add rating to report
    addRating: async (req, res) => {
        try {
            const { report_id, rating, comment } = req.body;

            if (!report_id || !rating) {
                return res.status(400).json({
                    success: false,
                    message: 'Report ID and rating are required'
                });
            }

            if (rating < 1 || rating > 5) {
                return res.status(400).json({
                    success: false,
                    message: 'Rating must be between 1 and 5'
                });
            }

            // Check if user already rated this report
            const [existingRating] = await db.execute(
                'SELECT id FROM ratings WHERE report_id = ? AND user_id = ?',
                [report_id, req.user.id]
            );

            if (existingRating.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'You have already rated this report'
                });
            }

            // Verify report exists
            const [reports] = await db.execute(
                'SELECT id FROM reports WHERE id = ?',
                [report_id]
            );

            if (reports.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Report not found'
                });
            }

            const [result] = await db.execute(
                'INSERT INTO ratings (report_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
                [report_id, req.user.id, rating, comment || '']
            );

            res.status(201).json({
                success: true,
                message: 'Rating submitted successfully',
                data: { ratingId: result.insertId }
            });
        } catch (error) {
            console.error('Add rating error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error while submitting rating'
            });
        }
    },

    // Get ratings for a report
    getReportRatings: async (req, res) => {
        try {
            const { report_id } = req.params;

            const [ratings] = await db.execute(`
                SELECT r.*, u.name as user_name, u.role as user_role 
                FROM ratings r 
                JOIN users u ON r.user_id = u.id 
                WHERE r.report_id = ? 
                ORDER BY r.created_at DESC
            `, [report_id]);

            res.json({
                success: true,
                data: { ratings }
            });
        } catch (error) {
            console.error('Get ratings error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error while fetching ratings'
            });
        }
    },

    // Get average rating for a report
    getAverageRating: async (req, res) => {
        try {
            const { report_id } = req.params;

            const [result] = await db.execute(`
                SELECT AVG(rating) as average_rating, COUNT(*) as total_ratings 
                FROM ratings 
                WHERE report_id = ?
            `, [report_id]);

            res.json({
                success: true,
                data: { 
                    averageRating: result[0].average_rating ? parseFloat(result[0].average_rating).toFixed(1) : 0,
                    totalRatings: result[0].total_ratings
                }
            });
        } catch (error) {
            console.error('Get average rating error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error while fetching average rating'
            });
        }
    },

    // Update user's rating
    updateRating: async (req, res) => {
        try {
            const { report_id, rating, comment } = req.body;

            if (!report_id || !rating) {
                return res.status(400).json({
                    success: false,
                    message: 'Report ID and rating are required'
                });
            }

            const [result] = await db.execute(
                'UPDATE ratings SET rating = ?, comment = ? WHERE report_id = ? AND user_id = ?',
                [rating, comment || '', report_id, req.user.id]
            );

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Rating not found'
                });
            }

            res.json({
                success: true,
                message: 'Rating updated successfully'
            });
        } catch (error) {
            console.error('Update rating error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error while updating rating'
            });
        }
    }
};

module.exports = ratingController;