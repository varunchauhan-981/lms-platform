import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { API, authHeaders } from '../services/api';
import { getVideoEmbed } from '../services/video';

export default function CoursePlayer({ user, token, showToast }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadCourseData = async () => {
    setLoading(true);
    try {
      const cRes = await fetch(`${API}/courses/${id}`);
      if (!cRes.ok) {
        showToast('Course not found', 'danger');
        return navigate('/');
      }
      const cData = await cRes.json();
      setCourse(cData);

      if (token) {
        const eRes = await fetch(`${API}/enrollments/my`, { headers: authHeaders(token) });
        if (eRes.ok) {
          const list = await eRes.json();
          const found = list.find((e) => e.course && e.course._id === id);
          setEnrollment(found || null);
        }
      }
    } catch {
      showToast('Failed to load course player', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourseData();
  }, [id, token]);

  const handleEnroll = async () => {
    if (!user) {
      showToast('Please login to enroll', 'warning');
      return navigate('/login');
    }
    try {
      const res = await fetch(`${API}/enrollments`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({ courseId: id })
      });
      const data = await res.json();
      if (!res.ok) return showToast(data.message || 'Could not enroll', 'danger');
      setEnrollment(data);
      showToast('Enrolled! Start watching lessons.', 'success');
    } catch {
      showToast('Enrollment failed', 'danger');
    }
  };

  const toggleLessonComplete = async (lessonId) => {
    if (!enrollment) return showToast('Enroll first to track progress', 'warning');
    try {
      const res = await fetch(`${API}/enrollments/${id}/progress`, {
        method: 'PATCH',
        headers: authHeaders(token),
        body: JSON.stringify({ lessonId })
      });
      if (!res.ok) return showToast('Could not update progress', 'danger');
      const updated = await res.json();
      setEnrollment(updated);
    } catch {
      showToast('Network error updating progress', 'danger');
    }
  };

  if (loading) return <div className="container py-5 text-center text-muted">Loading course player...</div>;
  if (!course) return null;

  const lessons = course.lessons || [];
  const activeLesson = lessons[activeIndex];
  const embed = getVideoEmbed(activeLesson?.videoUrl);
  const isCompleted = activeLesson && enrollment?.completedLessons?.includes(activeLesson._id);

  return (
    <div className="container-fluid px-lg-5 py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <div>
          <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'} className="text-decoration-none small">
            <i className="bi bi-arrow-left me-1"></i>Back to Dashboard
          </Link>
          <h3 className="fw-bold mb-0 mt-1">{course.title}</h3>
          <div className="small text-muted">
            <span className="me-3"><i className="bi bi-person me-1"></i>{course.instructor}</span>
            <span className="badge bg-primary-subtle text-primary me-2">{course.category}</span>
            <span className="badge bg-secondary-subtle text-dark">{course.level}</span>
          </div>
        </div>
        {!enrollment && user?.role !== 'admin' && (
          <button className="btn btn-primary fw-semibold" onClick={handleEnroll}>
            Enroll to Track Progress
          </button>
        )}
      </div>

      <div className="row g-4">
        {/* Left: Video Player & Controls */}
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm overflow-hidden rounded-4 mb-3">
            {activeLesson ? (
              embed.type === 'video' ? (
                <div className="ratio ratio-16x9 bg-dark">
                  <video key={embed.src} src={embed.src} controls className="w-100 h-100" />
                </div>
              ) : embed.type === 'iframe' ? (
                <div className="ratio ratio-16x9 bg-dark">
                  <iframe
                    key={embed.src}
                    src={embed.src}
                    title={activeLesson.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div
                  className="bg-dark text-white d-flex flex-column align-items-center justify-content-center p-5 text-center"
                  style={{ minHeight: '340px' }}
                >
                  <i className="bi bi-play-btn fs-1 text-warning mb-2"></i>
                  <h5 className="mb-1">No video URL added for this lesson yet</h5>
                  <p className="small text-secondary mb-0">
                    Admin can add a YouTube or MP4 video link from the Admin Dashboard.
                  </p>
                </div>
              )
            ) : (
              <div className="p-5 text-center text-muted">No lessons available in this course yet.</div>
            )}

            {activeLesson && (
              <div className="card-body p-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                  <h4 className="fw-bold mb-0">
                    {activeIndex + 1}. {activeLesson.title}
                  </h4>
                  <span className="badge bg-light text-dark border">
                    <i className="bi bi-clock me-1"></i>{activeLesson.duration}
                  </span>
                </div>
                <p className="text-muted mb-4">{activeLesson.content}</p>

                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 border-top pt-3">
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-outline-secondary btn-sm"
                      disabled={activeIndex === 0}
                      onClick={() => setActiveIndex((i) => i - 1)}
                    >
                      <i className="bi bi-chevron-left me-1"></i>Previous
                    </button>
                    <button
                      className="btn btn-outline-secondary btn-sm"
                      disabled={activeIndex >= lessons.length - 1}
                      onClick={() => setActiveIndex((i) => i + 1)}
                    >
                      Next<i className="bi bi-chevron-right ms-1"></i>
                    </button>
                  </div>

                  {enrollment && (
                    <button
                      className={`btn btn-sm fw-semibold ${isCompleted ? 'btn-success' : 'btn-outline-success'}`}
                      onClick={() => toggleLessonComplete(activeLesson._id)}
                    >
                      <i className={`bi ${isCompleted ? 'bi-check-circle-fill' : 'bi-check-circle'} me-1`}></i>
                      {isCompleted ? 'Completed' : 'Mark as Complete'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Course Curriculum Sidebar */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 p-3">
            <h5 className="fw-bold mb-2">Course Content</h5>
            {enrollment && (
              <div className="mb-3">
                <div className="d-flex justify-content-between small mb-1">
                  <span className="text-muted">Your Progress</span>
                  <span className="fw-semibold">{enrollment.progress}%</span>
                </div>
                <div className="progress" style={{ height: '8px' }}>
                  <div
                    className={`progress-bar ${enrollment.progress === 100 ? 'bg-success' : 'bg-primary'}`}
                    style={{ width: `${enrollment.progress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="list-group list-group-flush">
              {lessons.map((lesson, idx) => {
                const done = enrollment?.completedLessons?.includes(lesson._id);
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={lesson._id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`list-group-item list-group-item-action rounded-3 mb-1 border-0 d-flex align-items-start justify-content-between gap-2 ${
                      isActive ? 'bg-primary text-white' : 'bg-light'
                    }`}
                  >
                    <div className="d-flex align-items-start gap-2 text-start">
                      <i
                        className={`bi mt-1 ${
                          done
                            ? 'bi-check-circle-fill text-success'
                            : lesson.videoUrl
                            ? 'bi-play-circle'
                            : 'bi-journal-text'
                        } ${isActive && !done ? 'text-white' : ''}`}
                      ></i>
                      <div>
                        <div className="small fw-semibold">{idx + 1}. {lesson.title}</div>
                        <div className={`small ${isActive ? 'text-white-50' : 'text-muted'}`}>
                          {lesson.duration}
                          {lesson.videoUrl ? ' • Video' : ''}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
