const db = require('../config/database');

const courseController = {
    // Get courses based on user role
    getMyCourses: async (req, res) => {
        try {
            let query = '';
            let params = [];

            switch (req.user.role) {
                case 'lecturer':
                    query = 'SELECT * FROM courses WHERE lecturer_id = ?';
                    params = [req.user.id];
                    break;
                case 'pl':
                    query = 'SELECT * FROM courses WHERE program_leader_id = ?';
                    params = [req.user.id];
                    break;
                case 'prl':
                    query = `
                        SELECT DISTINCT c.* FROM courses c 
                        JOIN users u ON c.lecturer_id = u.id 
                        WHERE u.faculty = ?
                    `;
                    params = [req.user.faculty];
                    break;
                case 'student':
                    query = 'SELECT * FROM courses';
                    break;
                default:
                    return res.status(403).json({
                        success: false,
                        message: 'Access denied for this role'
                    });
            }

            const [courses] = await db.execute(query, params);

            res.json({
                success: true,
                data: { courses }
            });
        } catch (error) {
            console.error('Get courses error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error while fetching courses'
            });
        }
    },

    // Get all courses (PL only)
    getAllCourses: async (req, res) => {
        try {
            const [courses] = await db.execute(`
                SELECT c.*, u.name as lecturer_name, pl.name as program_leader_name 
                FROM courses c 
                LEFT JOIN users u ON c.lecturer_id = u.id 
                LEFT JOIN users pl ON c.program_leader_id = pl.id
                ORDER BY c.course_name
            `);

            res.json({
                success: true,
                data: { courses }
            });
        } catch (error) {
            console.error('Get all courses error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error while fetching courses'
            });
        }
    },

    // Create new course (PL only)
    createCourse: async (req, res) => {
        try {
            const { course_name, course_code, lecturer_id, stream } = req.body;

            if (!course_name || !course_code) {
                return res.status(400).json({
                    success: false,
                    message: 'Course name and code are required'
                });
            }

            const [result] = await db.execute(
                'INSERT INTO courses (course_name, course_code, lecturer_id, program_leader_id, stream) VALUES (?, ?, ?, ?, ?)',
                [course_name, course_code, lecturer_id || null, req.user.id, stream || '']
            );

            res.status(201).json({
                success: true,
                message: 'Course created successfully',
                data: { courseId: result.insertId }
            });
        } catch (error) {
            console.error('Create course error:', error);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({
                    success: false,
                    message: 'Course code already exists'
                });
            }
            res.status(500).json({
                success: false,
                message: 'Internal server error while creating course'
            });
        }
    },

    // Assign lecturer to course (PL only)
    assignLecturer: async (req, res) => {
        try {
            const { course_id, lecturer_id } = req.body;

            if (!course_id) {
                return res.status(400).json({
                    success: false,
                    message: 'Course ID is required'
                });
            }

            await db.execute(
                'UPDATE courses SET lecturer_id = ? WHERE id = ?',
                [lecturer_id || null, course_id]
            );

            res.json({
                success: true,
                message: lecturer_id ? 'Lecturer assigned successfully' : 'Lecturer removed from course'
            });
        } catch (error) {
            console.error('Assign lecturer error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error while assigning lecturer'
            });
        }
    },

    // Get all lecturers for assignment
    getLecturers: async (req, res) => {
        try {
            const [lecturers] = await db.execute(
                'SELECT id, name, email, faculty FROM users WHERE role = "lecturer" ORDER BY name'
            );

            res.json({
                success: true,
                data: { lecturers }
            });
        } catch (error) {
            console.error('Get lecturers error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error while fetching lecturers'
            });
        }
    }
};

module.exports = courseController;