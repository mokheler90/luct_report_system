import React, { useState, useEffect } from 'react';
import { coursesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import ErrorAlert, { SuccessAlert } from '../components/Common/ErrorAlert';

const CourseManagement = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('courses');

  // Course form state
  const [courseForm, setCourseForm] = useState({
    course_name: '',
    course_code: '',
    lecturer_id: '',
    stream: ''
  });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      if (activeTab === 'courses') {
        const [coursesRes, lecturersRes] = await Promise.all([
          coursesAPI.getAllCourses(),
          coursesAPI.getLecturers()
        ]);

        if (coursesRes.data.success) {
          setCourses(coursesRes.data.data.courses);
        }

        if (lecturersRes.data.success) {
          setLecturers(lecturersRes.data.data.lecturers);
        }
      }

    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    
    if (!courseForm.course_name || !courseForm.course_code || !courseForm.stream) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      const response = await coursesAPI.createCourse(courseForm);
      
      if (response.data.success) {
        setSuccess('Course created successfully!');
        setCourseForm({ course_name: '', course_code: '', lecturer_id: '', stream: '' });
        fetchData(); // Refresh the list
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create course.');
    }
  };

  const handleAssignLecturer = async (courseId, lecturerId) => {
    try {
      const response = await coursesAPI.assignLecturer({
        course_id: courseId,
        lecturer_id: lecturerId
      });
      
      if (response.data.success) {
        setSuccess(response.data.message);
        fetchData(); // Refresh the list
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to assign lecturer.');
    }
  };

  const clearMessages = () => {
    setError('');
    setSuccess('');
  };

  if (loading && activeTab === 'courses') {
    return <LoadingSpinner text="Loading course data..." />;
  }

  return (
    <div className="container-fluid py-4">
      <div className="row">
        <div className="col-12">
          {/* Header */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="mb-1">
                <i className="bi bi-book me-2 text-primary"></i>
                Course Management
              </h2>
              <p className="text-muted mb-0">
                Manage program courses and assign lecturers
              </p>
            </div>
            <div className="badge bg-primary fs-6">
              Program Leader
            </div>
          </div>

          <ErrorAlert message={error} onDismiss={clearMessages} />
          <SuccessAlert message={success} onDismiss={clearMessages} />

          {/* Navigation Tabs */}
          <div className="card luct-card mb-4">
            <div className="card-body">
              <ul className="nav nav-pills nav-fill">
                <li className="nav-item">
                  <button 
                    className={`nav-link ${activeTab === 'courses' ? 'active' : ''}`}
                    onClick={() => setActiveTab('courses')}
                  >
                    <i className="bi bi-book me-2"></i>
                    Course Management
                  </button>
                </li>
                <li className="nav-item">
                  <button 
                    className={`nav-link ${activeTab === 'lecturers' ? 'active' : ''}`}
                    onClick={() => setActiveTab('lecturers')}
                  >
                    <i className="bi bi-people me-2"></i>
                    Lecturers Overview
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Tab Content */}
          <div className="tab-content">
            {activeTab === 'courses' && (
              <CoursesTab 
                courses={courses}
                lecturers={lecturers}
                courseForm={courseForm}
                setCourseForm={setCourseForm}
                onCreateCourse={handleCreateCourse}
                onAssignLecturer={handleAssignLecturer}
                onRefresh={fetchData}
              />
            )}

            {activeTab === 'lecturers' && (
              <LecturersTab 
                lecturers={lecturers}
                courses={courses}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const CoursesTab = ({ 
  courses, 
  lecturers, 
  courseForm, 
  setCourseForm, 
  onCreateCourse, 
  onAssignLecturer,
  onRefresh 
}) => {
  return (
    <div className="row">
      {/* Create Course Form */}
      <div className="col-lg-5 mb-4">
        <div className="card luct-card h-100">
          <div className="card-header bg-success text-white">
            <h5 className="mb-0">
              <i className="bi bi-plus-circle me-2"></i>
              Create New Course
            </h5>
          </div>
          <div className="card-body">
            <form onSubmit={onCreateCourse}>
              <div className="mb-3">
                <label className="form-label required">Course Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={courseForm.course_name}
                  onChange={(e) => setCourseForm({...courseForm, course_name: e.target.value})}
                  placeholder="e.g., Web Application Development"
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label required">Course Code</label>
                <input
                  type="text"
                  className="form-control"
                  value={courseForm.course_code}
                  onChange={(e) => setCourseForm({...courseForm, course_code: e.target.value})}
                  placeholder="e.g., DIWA2110"
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label required">Stream</label>
                <input
                  type="text"
                  className="form-control"
                  value={courseForm.stream}
                  onChange={(e) => setCourseForm({...courseForm, stream: e.target.value})}
                  placeholder="e.g., ICT, Business ICT"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label">Assign Lecturer</label>
                <select
                  className="form-select"
                  value={courseForm.lecturer_id}
                  onChange={(e) => setCourseForm({...courseForm, lecturer_id: e.target.value})}
                >
                  <option value="">Select Lecturer (Optional)</option>
                  {lecturers.map(lecturer => (
                    <option key={lecturer.id} value={lecturer.id}>
                      {lecturer.name} ({lecturer.faculty})
                    </option>
                  ))}
                </select>
                <div className="form-text">
                  You can assign a lecturer now or later
                </div>
              </div>

              <button type="submit" className="btn btn-success w-100">
                <i className="bi bi-check-circle me-2"></i>
                Create Course
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Courses List */}
      <div className="col-lg-7">
        <div className="card luct-card">
          <div className="card-header d-flex justify-content-between align-items-center">
            <h5 className="mb-0">
              <i className="bi bi-list-check me-2"></i>
              Program Courses ({courses.length})
            </h5>
            <button 
              className="btn btn-sm btn-outline-primary"
              onClick={onRefresh}
            >
              <i className="bi bi-arrow-clockwise me-1"></i>
              Refresh
            </button>
          </div>
          <div className="card-body">
            {courses.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i className="bi bi-book display-4 mb-3"></i>
                <h5>No courses created yet</h5>
                <p>Create your first course using the form on the left</p>
              </div>
            ) : (
              <div className="courses-list">
                {courses.map(course => (
                  <div key={course.id} className="course-item mb-3 p-3 border rounded">
                    <div className="row align-items-center">
                      <div className="col-md-5">
                        <h6 className="mb-1 text-primary">{course.course_code}</h6>
                        <p className="mb-1 small">{course.course_name}</p>
                        <span className="badge bg-light text-dark">{course.stream}</span>
                      </div>
                      
                      <div className="col-md-4">
                        <div className="lecturer-info">
                          <small className="text-muted d-block mb-1">Assigned Lecturer</small>
                          <span className={course.lecturer_name ? 'fw-semibold text-success' : 'text-muted fst-italic'}>
                            {course.lecturer_name || 'Not assigned'}
                          </span>
                          {course.lecturer_name && (
                            <small className="text-muted d-block">
                              {course.lecturer_faculty}
                            </small>
                          )}
                        </div>
                      </div>
                      
                      <div className="col-md-3">
                        <label className="form-label small mb-1">Assign/Change Lecturer</label>
                        <select 
                          className="form-select form-select-sm"
                          value={course.lecturer_id || ''}
                          onChange={(e) => onAssignLecturer(course.id, e.target.value)}
                        >
                          <option value="">Select Lecturer</option>
                          {lecturers.map(lecturer => (
                            <option key={lecturer.id} value={lecturer.id}>
                              {lecturer.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    
                    <div className="row mt-2">
                      <div className="col-12">
                        <small className="text-muted">
                          <i className="bi bi-calendar me-1"></i>
                          Created: {new Date(course.created_at).toLocaleDateString()}
                        </small>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const LecturersTab = ({ lecturers, courses }) => {
  // Count courses per lecturer
  const lecturerStats = lecturers.map(lecturer => {
    const assignedCourses = courses.filter(course => course.lecturer_id === lecturer.id);
    return {
      ...lecturer,
      courseCount: assignedCourses.length,
      assignedCourses: assignedCourses
    };
  });

  return (
    <div className="row">
      <div className="col-12">
        <div className="card luct-card">
          <div className="card-header">
            <h5 className="mb-0">
              <i className="bi bi-people me-2"></i>
              Lecturers Overview ({lecturers.length})
            </h5>
          </div>
          <div className="card-body">
            {lecturers.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i className="bi bi-person-x display-4 mb-3"></i>
                <h5>No lecturers available</h5>
                <p>Lecturers need to register in the system first</p>
              </div>
            ) : (
              <div className="row">
                {lecturerStats.map(lecturer => (
                  <div key={lecturer.id} className="col-md-6 col-lg-4 mb-4">
                    <div className="lecturer-card card h-100">
                      <div className="card-body text-center">
                        <div className="lecturer-avatar mb-3">
                          <i className="bi bi-person-circle display-4 text-primary"></i>
                        </div>
                        
                        <h5 className="card-title">{lecturer.name}</h5>
                        <p className="card-text text-muted">{lecturer.email}</p>
                        
                        <div className="lecturer-info mb-3">
                          <span className="badge bg-primary mb-2">{lecturer.faculty}</span>
                          <div className="course-count">
                            <i className="bi bi-book me-1"></i>
                            {lecturer.courseCount} course(s) assigned
                          </div>
                        </div>

                        {lecturer.assignedCourses.length > 0 && (
                          <div className="assigned-courses">
                            <small className="text-muted d-block mb-1">Assigned Courses:</small>
                            {lecturer.assignedCourses.map(course => (
                              <span key={course.id} className="badge bg-light text-dark me-1 mb-1">
                                {course.course_code}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseManagement;