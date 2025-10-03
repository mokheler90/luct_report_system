const db = require('../config/database');
const XLSX = require('xlsx');

const reportController = {
    // Create new report (Lecturer only)
    createReport: async (req, res) => {
        try {
            const {
                faculty_name, class_name, week_of_reporting, date_of_lecture,
                course_id, actual_students_present, total_registered_students,
                venue, scheduled_time, topic_taught, learning_outcomes, recommendations
            } = req.body;

            // Validation
            if (!faculty_name || !class_name || !week_of_reporting || !date_of_lecture || 
                !course_id || !actual_students_present || !total_registered_students ||
                !venue || !scheduled_time || !topic_taught || !learning_outcomes) {
                return res.status(400).json({
                    success: false,
                    message: 'All required fields must be filled'
                });
            }

            const [result] = await db.execute(
                `INSERT INTO reports (
                    lecturer_id, course_id, faculty_name, class_name, week_of_reporting,
                    date_of_lecture, actual_students_present, total_registered_students,
                    venue, scheduled_time, topic_taught, learning_outcomes, recommendations
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    req.user.id, course_id, faculty_name, class_name, week_of_reporting,
                    date_of_lecture, actual_students_present, total_registered_students,
                    venue, scheduled_time, topic_taught, learning_outcomes, recommendations || ''
                ]
            );

            res.status(201).json({
                success: true,
                message: 'Report submitted successfully',
                data: { reportId: result.insertId }
            });

        } catch (error) {
            console.error('Create report error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error while creating report'
            });
        }
    },

    // Get lecturer's own reports
    getMyReports: async (req, res) => {
        try {
            const [reports] = await db.execute(
                `SELECT r.*, c.course_name, c.course_code 
                 FROM reports r 
                 JOIN courses c ON r.course_id = c.id 
                 WHERE r.lecturer_id = ? 
                 ORDER BY r.created_at DESC`,
                [req.user.id]
            );

            res.json({
                success: true,
                data: { reports }
            });
        } catch (error) {
            console.error('Get reports error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error while fetching reports'
            });
        }
    },

    // Get all reports (for PRL, PL, Student)
    getAllReports: async (req, res) => {
        try {
            let query = `
                SELECT r.*, c.course_name, c.course_code, u.name as lecturer_name,
                       (SELECT AVG(rating) FROM ratings WHERE report_id = r.id) as avg_rating,
                       (SELECT COUNT(*) FROM ratings WHERE report_id = r.id) as rating_count
                FROM reports r 
                JOIN courses c ON r.course_id = c.id 
                JOIN users u ON r.lecturer_id = u.id 
            `;

            let params = [];

            // PRL can only see reports from their faculty
            if (req.user.role === 'prl') {
                query += ` WHERE u.faculty = ? `;
                params.push(req.user.faculty);
            }

            query += ` ORDER BY r.created_at DESC`;

            const [reports] = await db.execute(query, params);

            res.json({
                success: true,
                data: { reports }
            });
        } catch (error) {
            console.error('Get all reports error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error while fetching reports'
            });
        }
    },

    // Search reports
    searchReports: async (req, res) => {
        try {
            const { search } = req.query;
            
            if (!search) {
                return res.status(400).json({
                    success: false,
                    message: 'Search query is required'
                });
            }

            let query = `
                SELECT r.*, c.course_name, c.course_code, u.name as lecturer_name,
                       (SELECT AVG(rating) FROM ratings WHERE report_id = r.id) as avg_rating
                FROM reports r 
                JOIN courses c ON r.course_id = c.id 
                JOIN users u ON r.lecturer_id = u.id 
                WHERE (c.course_name LIKE ? OR c.course_code LIKE ? OR u.name LIKE ? OR r.topic_taught LIKE ?)
            `;

            const searchParam = `%${search}%`;
            let params = [searchParam, searchParam, searchParam, searchParam];

            // PRL faculty filter
            if (req.user.role === 'prl') {
                query += ` AND u.faculty = ?`;
                params.push(req.user.faculty);
            }

            query += ` ORDER BY r.created_at DESC`;

            const [reports] = await db.execute(query, params);

            res.json({
                success: true,
                data: { 
                    reports,
                    searchTerm: search
                }
            });
        } catch (error) {
            console.error('Search reports error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error while searching reports'
            });
        }
    },

    // Export reports to Excel
    exportToExcel: async (req, res) => {
        try {
            let query = `
                SELECT r.*, c.course_name, c.course_code, u.name as lecturer_name,
                       (SELECT AVG(rating) FROM ratings WHERE report_id = r.id) as avg_rating
                FROM reports r 
                JOIN courses c ON r.course_id = c.id 
                JOIN users u ON r.lecturer_id = u.id 
            `;

            let params = [];

            // PRL faculty filter
            if (req.user.role === 'prl') {
                query += ` WHERE u.faculty = ? `;
                params.push(req.user.faculty);
            }

            query += ` ORDER BY r.created_at DESC`;

            const [reports] = await db.execute(query, params);

            // Format data for Excel
            const excelData = reports.map(report => ({
                'Report ID': report.id,
                'Faculty': report.faculty_name,
                'Class': report.class_name,
                'Week': report.week_of_reporting,
                'Date': new Date(report.date_of_lecture).toLocaleDateString(),
                'Course Code': report.course_code,
                'Course Name': report.course_name,
                'Lecturer': report.lecturer_name,
                'Students Present': report.actual_students_present,
                'Total Students': report.total_registered_students,
                'Attendance Rate': `${((report.actual_students_present / report.total_registered_students) * 100).toFixed(1)}%`,
                'Venue': report.venue,
                'Scheduled Time': report.scheduled_time,
                'Topic Taught': report.topic_taught,
                'Learning Outcomes': report.learning_outcomes,
                'Recommendations': report.recommendations,
                'Average Rating': report.avg_rating ? report.avg_rating.toFixed(1) : 'N/A',
                'Created Date': new Date(report.created_at).toLocaleDateString()
            }));

            const worksheet = XLSX.utils.json_to_sheet(excelData);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'LUCT Reports');
            
            // Auto-size columns
            const maxWidth = excelData.reduce((w, r) => Math.max(w, r['Topic Taught'].length), 10);
            worksheet['!cols'] = [{ wch: 10 }, { wch: 15 }, { wch: 15 }, { wch: 8 }, { wch: 12 }, 
                                { wch: 12 }, { wch: 20 }, { wch: 20 }, { wch: 8 }, { wch: 8 }, 
                                { wch: 12 }, { wch: 15 }, { wch: 12 }, { wch: maxWidth }, 
                                { wch: maxWidth }, { wch: maxWidth }, { wch: 12 }, { wch: 12 }];
            
            const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
            
            res.setHeader('Content-Disposition', 'attachment; filename=luct_reports_export.xlsx');
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.send(buffer);

        } catch (error) {
            console.error('Export error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error while exporting reports'
            });
        }
    },

    // Get single report details
    getReportById: async (req, res) => {
        try {
            const { id } = req.params;

            const [reports] = await db.execute(
                `SELECT r.*, c.course_name, c.course_code, u.name as lecturer_name
                 FROM reports r 
                 JOIN courses c ON r.course_id = c.id 
                 JOIN users u ON r.lecturer_id = u.id 
                 WHERE r.id = ?`,
                [id]
            );

            if (reports.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Report not found'
                });
            }

            res.json({
                success: true,
                data: { report: reports[0] }
            });
        } catch (error) {
            console.error('Get report error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error while fetching report'
            });
        }
    }
};

module.exports = reportController;