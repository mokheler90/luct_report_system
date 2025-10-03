const db = require('../config/database');

const monitoringController = {
    // Get comprehensive monitoring data
    getMonitoringData: async (req, res) => {
        try {
            let reportsQuery = '';
            let params = [];

            switch (req.user.role) {
                case 'lecturer':
                    reportsQuery = `
                        SELECT r.*, c.course_name, c.course_code,
                               (SELECT AVG(rating) FROM ratings WHERE report_id = r.id) as avg_rating,
                               (SELECT COUNT(*) FROM ratings WHERE report_id = r.id) as rating_count
                        FROM reports r 
                        JOIN courses c ON r.course_id = c.id 
                        WHERE r.lecturer_id = ?
                        ORDER BY r.date_of_lecture DESC
                    `;
                    params = [req.user.id];
                    break;

                case 'student':
                    reportsQuery = `
                        SELECT r.*, c.course_name, c.course_code, u.name as lecturer_name,
                               (SELECT AVG(rating) FROM ratings WHERE report_id = r.id) as avg_rating,
                               (SELECT COUNT(*) FROM ratings WHERE report_id = r.id) as rating_count
                        FROM reports r 
                        JOIN courses c ON r.course_id = c.id 
                        JOIN users u ON r.lecturer_id = u.id
                        ORDER BY r.date_of_lecture DESC
                    `;
                    break;

                case 'prl':
                    reportsQuery = `
                        SELECT r.*, c.course_name, c.course_code, u.name as lecturer_name,
                               (SELECT AVG(rating) FROM ratings WHERE report_id = r.id) as avg_rating,
                               (SELECT COUNT(*) FROM ratings WHERE report_id = r.id) as rating_count
                        FROM reports r 
                        JOIN courses c ON r.course_id = c.id 
                        JOIN users u ON r.lecturer_id = u.id
                        WHERE u.faculty = ?
                        ORDER BY r.date_of_lecture DESC
                    `;
                    params = [req.user.faculty];
                    break;

                case 'pl':
                    reportsQuery = `
                        SELECT r.*, c.course_name, c.course_code, u.name as lecturer_name,
                               (SELECT AVG(rating) FROM ratings WHERE report_id = r.id) as avg_rating,
                               (SELECT COUNT(*) FROM ratings WHERE report_id = r.id) as rating_count
                        FROM reports r 
                        JOIN courses c ON r.course_id = c.id 
                        JOIN users u ON r.lecturer_id = u.id
                        ORDER BY r.date_of_lecture DESC
                    `;
                    break;

                default:
                    return res.status(403).json({
                        success: false,
                        message: 'Access denied for this role'
                    });
            }

            const [reports] = await db.execute(reportsQuery, params);

            // Calculate comprehensive statistics
            const totalReports = reports.length;
            const totalStudents = reports.reduce((sum, report) => sum + report.actual_students_present, 0);
            const totalCapacity = reports.reduce((sum, report) => sum + report.total_registered_students, 0);
            const avgAttendance = totalReports > 0 ? (totalStudents / totalReports).toFixed(1) : 0;
            const attendanceRate = totalCapacity > 0 ? ((totalStudents / totalCapacity) * 100).toFixed(1) : 0;
            
            const ratings = reports.map(r => r.avg_rating).filter(r => r);
            const avgRating = ratings.length > 0 ? 
                (ratings.reduce((sum, rating) => sum + parseFloat(rating), 0) / ratings.length).toFixed(1) : 0;

            // Course-wise statistics
            const courseStats = {};
            reports.forEach(report => {
                if (!courseStats[report.course_id]) {
                    courseStats[report.course_id] = {
                        course_name: report.course_name,
                        course_code: report.course_code,
                        total_reports: 0,
                        total_students: 0,
                        total_capacity: 0,
                        total_rating: 0,
                        rating_count: 0
                    };
                }
                courseStats[report.course_id].total_reports++;
                courseStats[report.course_id].total_students += report.actual_students_present;
                courseStats[report.course_id].total_capacity += report.total_registered_students;
                if (report.avg_rating) {
                    courseStats[report.course_id].total_rating += parseFloat(report.avg_rating);
                    courseStats[report.course_id].rating_count++;
                }
            });

            // Convert to array and calculate averages
            const courseStatistics = Object.values(courseStats).map(course => ({
                ...course,
                avg_attendance: (course.total_students / course.total_reports).toFixed(1),
                attendance_rate: ((course.total_students / course.total_capacity) * 100).toFixed(1),
                avg_rating: course.rating_count > 0 ? (course.total_rating / course.rating_count).toFixed(1) : 0
            }));

            res.json({
                success: true,
                data: {
                    reports,
                    statistics: {
                        totalReports,
                        totalStudents,
                        totalCapacity,
                        avgAttendance,
                        attendanceRate: `${attendanceRate}%`,
                        avgRating,
                        totalCourses: courseStatistics.length
                    },
                    courseStatistics
                }
            });
        } catch (error) {
            console.error('Get monitoring data error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error while fetching monitoring data'
            });
        }
    },

    // Get attendance trends over weeks
    getAttendanceTrends: async (req, res) => {
        try {
            let query = '';
            let params = [];

            if (req.user.role === 'prl') {
                query = `
                    SELECT r.week_of_reporting, 
                           AVG(r.actual_students_present) as avg_attendance,
                           AVG(r.actual_students_present / r.total_registered_students * 100) as attendance_rate,
                           COUNT(*) as report_count
                    FROM reports r 
                    JOIN users u ON r.lecturer_id = u.id
                    WHERE u.faculty = ?
                    GROUP BY r.week_of_reporting 
                    ORDER BY r.week_of_reporting
                `;
                params = [req.user.faculty];
            } else if (req.user.role === 'lecturer') {
                query = `
                    SELECT week_of_reporting, 
                           AVG(actual_students_present) as avg_attendance,
                           AVG(actual_students_present / total_registered_students * 100) as attendance_rate,
                           COUNT(*) as report_count
                    FROM reports 
                    WHERE lecturer_id = ?
                    GROUP BY week_of_reporting 
                    ORDER BY week_of_reporting
                `;
                params = [req.user.id];
            } else {
                query = `
                    SELECT week_of_reporting, 
                           AVG(actual_students_present) as avg_attendance,
                           AVG(actual_students_present / total_registered_students * 100) as attendance_rate,
                           COUNT(*) as report_count
                    FROM reports 
                    GROUP BY week_of_reporting 
                    ORDER BY week_of_reporting
                `;
            }

            const [trends] = await db.execute(query, params);

            res.json({
                success: true,
                data: { trends }
            });
        } catch (error) {
            console.error('Get attendance trends error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error while fetching attendance trends'
            });
        }
    },

    // Get rating trends
    getRatingTrends: async (req, res) => {
        try {
            let query = '';
            let params = [];

            if (req.user.role === 'prl') {
                query = `
                    SELECT r.week_of_reporting, 
                           AVG(rat.rating) as avg_rating,
                           COUNT(rat.rating) as rating_count
                    FROM reports r 
                    JOIN ratings rat ON r.id = rat.report_id
                    JOIN users u ON r.lecturer_id = u.id
                    WHERE u.faculty = ?
                    GROUP BY r.week_of_reporting 
                    ORDER BY r.week_of_reporting
                `;
                params = [req.user.faculty];
            } else if (req.user.role === 'lecturer') {
                query = `
                    SELECT r.week_of_reporting, 
                           AVG(rat.rating) as avg_rating,
                           COUNT(rat.rating) as rating_count
                    FROM reports r 
                    JOIN ratings rat ON r.id = rat.report_id
                    WHERE r.lecturer_id = ?
                    GROUP BY r.week_of_reporting 
                    ORDER BY r.week_of_reporting
                `;
                params = [req.user.id];
            } else {
                query = `
                    SELECT r.week_of_reporting, 
                           AVG(rat.rating) as avg_rating,
                           COUNT(rat.rating) as rating_count
                    FROM reports r 
                    JOIN ratings rat ON r.id = rat.report_id
                    GROUP BY r.week_of_reporting 
                    ORDER BY r.week_of_reporting
                `;
            }

            const [trends] = await db.execute(query, params);

            res.json({
                success: true,
                data: { trends }
            });
        } catch (error) {
            console.error('Get rating trends error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error while fetching rating trends'
            });
        }
    }
};

module.exports = monitoringController;