import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API, authHeaders } from '../services/api';

const emptyCourse = {
  title: '',
  description: '',
  category: 'Web Development',
  instructor: 'Admin Instructor',
  duration: '4 Weeks',
  level: 'Beginner',
  thumbnail: ''
};

const emptyLesson = {
  title: '',
  duration: '15 min',
  videoUrl: '',
  content: ''
};

export default function AdminDashboard({ token, showToast }) {
  const [courses, setCourses] = useState([]);
  const [analytics, setAnalytics] = useState({ byCategory: [], enrollmentStats: [] });
  const [enrollments, setEnrollments] = useState([]);
  const [courseForm, setCourseForm] = useState(emptyCourse);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [lessonForm, setLessonForm] = useState(emptyLesson);

  const loadAll = async () => {
    try {
      const [cRes, aRes, eRes] = await Promise.all([
        fetch(`${API}/courses`),
        fetch(`${API}/courses/analytics`, { headers: authHeaders(token) }),
        fetch(`${API}/enrollments/all`, { headers: authHeaders(token) })
      ]);
      if (cRes.ok) {
        const list = await cRes.json();
        setCourses(list);
        if (!selectedCourseId && list.length > 0) setSelectedCourseId(list[0]._id);
      }
      if (aRes.ok) setAnalytics(await aRes.json());
      if (eRes.ok) setEnrollments(await eRes.json());
    } catch {
      showToast('Failed to load admin data', 'danger');
    }
  };

  useEffect(() => {
    if (token) loadAll();
  }, [token]);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...courseForm,
        thumbnail:
          courseForm.thumbnail.trim() ||
          `https://placehold.co/600x340/0d6efd/ffffff?text=${encodeURIComponent(courseForm.title)}`,
        lessons: []
      };
      const res = await fetch(`${API}/courses`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify(payload)
      });
      if (!res.ok) return showToast('Could not create course', 'danger');
      const created = await res.json();
      showToast('Course created! Now add video lessons below.', 'success');
      setCourseForm(emptyCourse);
      setSelectedCourseId(created._id);
      loadAll();
    } catch {
      showToast('Network error creating course', 'danger');
    }
  };

  const handleAddLesson = async (e) => {
    e.preventDefault();
    if (!selectedCourseId) return showToast('Select a course first', 'warning');
    try {
      const res = await fetch(`${API}/courses/${selectedCourseId}/lessons`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify(lessonForm)
      });
      if (!res.ok) return showToast('Could not add lesson', 'danger');
      showToast('Video lesson added to course!', 'success');
      setLessonForm(emptyLesson);
      loadAll();
    } catch {
      showToast('Network error adding lesson', 'danger');
    }
  };

  const handleDeleteLesson = async (courseId, lessonId) => {
    try {
      const res = await fetch(`${API}/courses/${courseId}/lessons/${lessonId}`, {
        method: 'DELETE',
        headers: authHeaders(token)
      });
      if (!res.ok) return showToast('Could not remove lesson', 'danger');
      showToast('Lesson removed', 'info');
      loadAll();
    } catch {
      showToast('Error deleting lesson', 'danger');
    }
  };

  const handleDeleteCourse = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try {
      const res = await fetch(`${API}/courses/${id}`, {
        method: 'DELETE',
        headers: authHeaders(token)
      });
      if (!res.ok) return showToast('Delete failed', 'danger');
      showToast('Course deleted', 'success');
      if (selectedCourseId === id) setSelectedCourseId('');
      loadAll();
    } catch {
      showToast('Network error deleting course', 'danger');
    }
  };

  const selectedCourse = courses.find((c) => c._id === selectedCourseId);

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">Admin Instructor Dashboard</h2>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm p-3">
            <div className="text-muted small">Total Courses</div>
            <div className="fs-2 fw-bold text-primary">{courses.length}</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm p-3">
            <div className="text-muted small">Total Enrollments</div>
            <div className="fs-2 fw-bold text-success">{enrollments.length}</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm p-3">
            <div className="text-muted small">Categories (Aggregated)</div>
            <div className="fs-2 fw-bold text-dark">{analytics.byCategory?.length || 0}</div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Create Course */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm p-4 mb-4">
            <h5 className="fw-bold mb-3">1. Create New Course</h5>
            <form onSubmit={handleCreateCourse}>
              <div className="mb-2">
                <label className="form-label small fw-semibold">Course Title</label>
                <input
                  className="form-control form-control-sm"
                  required
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  placeholder="e.g. Complete Node.js Masterclass"
                />
              </div>
              <div className="mb-2">
                <label className="form-label small fw-semibold">Description</label>
                <textarea
                  className="form-control form-control-sm"
                  rows="2"
                  required
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                />
              </div>
              <div className="row g-2 mb-2">
                <div className="col-6">
                  <label className="form-label small fw-semibold">Category</label>
                  <select
                    className="form-select form-select-sm"
                    value={courseForm.category}
                    onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
                  >
                    <option>Web Development</option>
                    <option>Database</option>
                    <option>Frontend</option>
                    <option>Backend</option>
                  </select>
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">Level</label>
                  <select
                    className="form-select form-select-sm"
                    value={courseForm.level}
                    onChange={(e) => setCourseForm({ ...courseForm, level: e.target.value })}
                  >
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>
                </div>
              </div>
              <div className="row g-2 mb-2">
                <div className="col-6">
                  <label className="form-label small fw-semibold">Instructor</label>
                  <input
                    className="form-control form-control-sm"
                    value={courseForm.instructor}
                    onChange={(e) => setCourseForm({ ...courseForm, instructor: e.target.value })}
                  />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">Duration</label>
                  <input
                    className="form-control form-control-sm"
                    value={courseForm.duration}
                    onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                  />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Thumbnail URL (optional)</label>
                <input
                  className="form-control form-control-sm"
                  value={courseForm.thumbnail}
                  onChange={(e) => setCourseForm({ ...courseForm, thumbnail: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <button className="btn btn-primary btn-sm w-100 fw-semibold">Create Course</button>
            </form>
          </div>

          {/* Add Video Lesson Form */}
          <div className="card border-0 shadow-sm p-4 border-start border-warning border-4">
            <h5 className="fw-bold mb-3">2. Add Video Lesson to Course</h5>
            <form onSubmit={handleAddLesson}>
              <div className="mb-2">
                <label className="form-label small fw-semibold">Select Course</label>
                <select
                  className="form-select form-select-sm"
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  required
                >
                  <option value="">-- Choose a course --</option>
                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div className="mb-2">
                <label className="form-label small fw-semibold">Lesson Title</label>
                <input
                  className="form-control form-control-sm"
                  required
                  value={lessonForm.title}
                  onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                  placeholder="e.g. Routing in Express.js"
                />
              </div>
              <div className="mb-2">
                <label className="form-label small fw-semibold">Video URL (YouTube or .mp4)</label>
                <input
                  className="form-control form-control-sm"
                  required
                  value={lessonForm.videoUrl}
                  onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=... or .mp4"
                />
              </div>
              <div className="mb-2">
                <label className="form-label small fw-semibold">Duration</label>
                <input
                  className="form-control form-control-sm"
                  value={lessonForm.duration}
                  onChange={(e) => setLessonForm({ ...lessonForm, duration: e.target.value })}
                  placeholder="e.g. 18 min"
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Lesson Notes / Description</label>
                <textarea
                  className="form-control form-control-sm"
                  rows="2"
                  value={lessonForm.content}
                  onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
                  placeholder="Summary or homework instructions..."
                />
              </div>
              <button className="btn btn-warning btn-sm w-100 fw-semibold">
                <i className="bi bi-camera-video me-1"></i>Add Video Lesson
              </button>
            </form>
          </div>
        </div>

        {/* Right: Manage Courses & Lessons */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm p-4 mb-4">
            <h5 className="fw-bold mb-3">All Courses</h5>
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Lessons</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((c) => (
                    <tr key={c._id} className={c._id === selectedCourseId ? 'table-primary' : ''}>
                      <td className="fw-medium">{c.title}</td>
                      <td><span className="badge bg-light text-dark border">{c.category}</span></td>
                      <td>{c.lessons?.length || 0}</td>
                      <td className="text-end text-nowrap">
                        <Link to={`/course/${c._id}`} className="btn btn-outline-primary btn-sm me-1">
                          Preview
                        </Link>
                        <button
                          className="btn btn-outline-secondary btn-sm me-1"
                          onClick={() => setSelectedCourseId(c._id)}
                        >
                          Lessons
                        </button>
                        <button className="btn btn-outline-danger btn-sm" onClick={() => handleDeleteCourse(c._id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {selectedCourse && (
            <div className="card border-0 shadow-sm p-4 mb-4">
              <h5 className="fw-bold mb-3">Lessons in: {selectedCourse.title}</h5>
              {selectedCourse.lessons?.length === 0 ? (
                <p className="text-muted small mb-0">No lessons yet. Use the form on the left to add a video lesson.</p>
              ) : (
                <ul className="list-group list-group-flush">
                  {selectedCourse.lessons.map((l, i) => (
                    <li key={l._id} className="list-group-item px-0 d-flex justify-content-between align-items-center">
                      <div>
                        <div className="fw-medium small">
                          {i + 1}. {l.title}{' '}
                          <span className="badge bg-light text-dark border ms-1">{l.duration}</span>
                        </div>
                        <div className="text-muted" style={{ fontSize: '12px' }}>
                          {l.videoUrl ? (
                            <span className="text-success"><i className="bi bi-camera-video me-1"></i>Video attached</span>
                          ) : (
                            <span className="text-warning"><i className="bi bi-exclamation-circle me-1"></i>No video link</span>
                          )}
                        </div>
                      </div>
                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleDeleteLesson(selectedCourse._id, l._id)}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="card border-0 shadow-sm p-4">
            <h5 className="fw-bold mb-3">MongoDB Aggregation: Category Stats</h5>
            <div className="table-responsive">
              <table className="table table-sm mb-0">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Total Courses</th>
                    <th>Total Lessons</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.byCategory?.map((row) => (
                    <tr key={row._id}>
                      <td>{row._id}</td>
                      <td>{row.totalCourses}</td>
                      <td>{row.totalLessons}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
