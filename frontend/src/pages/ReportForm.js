import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportsAPI, coursesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import ErrorAlert, { SuccessAlert } from '../components/Common/ErrorAlert';

const ReportForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    faculty_name: user.faculty || '',
    class_name: '',
    week_of_reporting: '',
    date_of_lecture: '',
    course_id: '',
    actual_students_present: '',
    total_registered_students: '',
    venue: '',
    scheduled_time: '',
    topic_taught: '',
    learning_outcomes: '',
    recommendations: ''
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await coursesAPI.getMyCourses();
      if (response.data.success) {
        setCourses(response.data.data.courses);
      }
    } catch (error) {
      setError('Failed to load courses. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear messages when user starts typing
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.course_id) {
      setError('Please select a course');
      return;
    }

    if (parseInt(formData.actual_students_present) > parseInt(formData.total_registered_students)) {
      setError('Actual students present cannot exceed total registered students');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const response = await reportsAPI.create(formData);
      
      if (response.data.success) {
        setSuccess('Report submitted successfully!');
        
        // Reset form
        setFormData({
          faculty_name: user.faculty || '',
          class_name: '',
          week_of_reporting: '',
          date_of_lecture: '',
          course_id: '',
          actual_students_present: '',
          total_registered_students: '',
          venue: '',
          scheduled_time: '',
          topic_taught: '',
          learning_outcomes: '',
          recommendations: ''
        });

        // Redirect after 2 seconds
        setTimeout(() => {
          navigate('/reports');
        }, 2000);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading courses..." />;
  }

  return (
    <div className="container-fluid py-4">
      <div className="row justify-content-center">
        <div className="col-12 col-xl-10">
          <div className="card luct-card">
            <div className="card-header bg-primary text-white">
              <div className="d-flex align-items-center">
                <i className="bi bi-clipboard-plus-fill me-3 fs-4"></i>
                <div>
                  <h4 className="mb-0">Lecturer Reporting Form</h4>
                  <p className="mb-0 opacity-75">Submit your class report for the week</p>
                </div>
              </div>
            </div>

            <div className="card-body p-4">
              <ErrorAlert message={error} onDismiss={() => setError('')} />
              <SuccessAlert message={success} onDismiss={() => setSuccess('')} />

              <form onSubmit={handleSubmit} className="report-form">
                {/* Basic Information Section */}
                <div className="form-section mb-4">
                  <h5 className="section-title">
                    <i className="bi bi-info-circle me-2"></i>
                    Basic Information
                  </h5>
                  
                  <div className="row g-3">
                    <div className="col-md-6">
                      <div className="form-group">
                        <label className="form-label required">Faculty Name</label>
                        <input
                          type="text"
                          className="form-control"
                          name="faculty_name"
                          value={formData.faculty_name}
                          onChange={handleChange}
                          required
                          disabled={submitting}
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="form-group">
                        <label className="form-label required">Class Name</label>
                        <input
                          type="text"
                          className="form-control"
                          name="class_name"
                          value={formData.class_name}
                          onChange={handleChange}
                          placeholder="e.g., DIWA2110 Class A"
                          required
                          disabled={submitting}
                        />
                      </div>
                    </div>

                    <div className="col-md-4">
                      <div className="form-group">
                        <label className="form-label required">Week of Reporting</label>
                        <input
                          type="number"
                          className="form-control"
                          name="week_of_reporting"
                          value={formData.week_of_reporting}
                          onChange={handleChange}
                          min="1"
                          max="52"
                          placeholder="e.g., 6"
                          required
                          disabled={submitting}
                        />
                      </div>
                    </div>

                    <div className="col-md-4">
                      <div className="form-group">
                        <label className="form-label required">Date of Lecture</label>
                        <input
                          type="date"
                          className="form-control"
                          name="date_of_lecture"
                          value={formData.date_of_lecture}
                          onChange={handleChange}
                          required
                          disabled={submitting}
                        />
                      </div>
                    </div>

                    <div className="col-md-4">
                      <div className="form-group">
                        <label className="form-label required">Course</label>
                        <select
                          className="form-select"
                          name="course_id"
                          value={formData.course_id}
                          onChange={handleChange}
                          required
                          disabled={submitting || courses.length === 0}
                        >
                          <option value="">Select Course</option>
                          {courses.map(course => (
                            <option key={course.id} value={course.id}>
                              {course.course_code} - {course.course_name}
                            </option>
                          ))}
                        </select>
                        {courses.length === 0 && (
                          <div className="form-text text-warning">
                            No courses assigned to you. Please contact Program Leader.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Attendance & Venue Section */}
                <div className="form-section mb-4">
                  <h5 className="section-title">
                    <i className="bi bi-people me-2"></i>
                    Attendance & Venue
                  </h5>
                  
                  <div className="row g-3">
                    <div className="col-md-6">
                      <div className="form-group">
                        <label className="form-label required">Actual Students Present</label>
                        <input
                          type="number"
                          className="form-control"
                          name="actual_students_present"
                          value={formData.actual_students_present}
                          onChange={handleChange}
                          min="0"
                          max="500"
                          placeholder="Number of students present"
                          required
                          disabled={submitting}
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="form-group">
                        <label className="form-label required">Total Registered Students</label>
                        <input
                          type="number"
                          className="form-control"
                          name="total_registered_students"
                          value={formData.total_registered_students}
                          onChange={handleChange}
                          min="1"
                          max="500"
                          placeholder="Total number of registered students"
                          required
                          disabled={submitting}
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="form-group">
                        <label className="form-label required">Venue</label>
                        <input
                          type="text"
                          className="form-control"
                          name="venue"
                          value={formData.venue}
                          onChange={handleChange}
                          placeholder="e.g., ICT Lab 1, Room 101"
                          required
                          disabled={submitting}
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="form-group">
                        <label className="form-label required">Scheduled Time</label>
                        <input
                          type="time"
                          className="form-control"
                          name="scheduled_time"
                          value={formData.scheduled_time}
                          onChange={handleChange}
                          required
                          disabled={submitting}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Teaching Content Section */}
                <div className="form-section mb-4">
                  <h5 className="section-title">
                    <i className="bi bi-journal-text me-2"></i>
                    Teaching Content
                  </h5>
                  
                  <div className="row g-3">
                    <div className="col-12">
                      <div className="form-group">
                        <label className="form-label required">Topic Taught</label>
                        <textarea
                          className="form-control"
                          name="topic_taught"
                          value={formData.topic_taught}
                          onChange={handleChange}
                          rows="3"
                          placeholder="Describe the main topic covered in this lecture..."
                          required
                          disabled={submitting}
                        />
                        <div className="form-text">
                          Be specific about the concepts, theories, or practical work covered.
                        </div>
                      </div>
                    </div>

                    <div className="col-12">
                      <div className="form-group">
                        <label className="form-label required">Learning Outcomes</label>
                        <textarea
                          className="form-control"
                          name="learning_outcomes"
                          value={formData.learning_outcomes}
                          onChange={handleChange}
                          rows="3"
                          placeholder="What should students be able to do after this lecture?"
                          required
                          disabled={submitting}
                        />
                        <div className="form-text">
                          List the specific skills or knowledge students should have gained.
                        </div>
                      </div>
                    </div>

                    <div className="col-12">
                      <div className="form-group">
                        <label className="form-label">Lecturer's Recommendations</label>
                        <textarea
                          className="form-control"
                          name="recommendations"
                          value={formData.recommendations}
                          onChange={handleChange}
                          rows="3"
                          placeholder="Any suggestions for improvement, follow-up activities, or student support needed..."
                          disabled={submitting}
                        />
                        <div className="form-text">
                          Optional: Suggestions for improving future sessions or addressing challenges.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form Actions */}
                <div className="form-actions">
                  <div className="row">
                    <div className="col-12">
                      <div className="d-flex gap-3 justify-content-end">
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => navigate('/dashboard')}
                          disabled={submitting}
                        >
                          <i className="bi bi-arrow-left me-2"></i>
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={submitting}
                        >
                          {submitting ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2"></span>
                              Submitting Report...
                            </>
                          ) : (
                            <>
                              <i className="bi bi-check-circle me-2"></i>
                              Submit Report
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportForm;