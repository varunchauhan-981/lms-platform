import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API, authHeaders } from '../services/api';

export default function StudentDashboard({ token, showToast }) {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API}/enrollments/my`, { headers: authHeaders(token) });
        const data = await res.json();
        setEnrollments(Array.isArray(data) ? data : []);
      } catch {
        showToast('Failed to load your courses', 'danger');
      } finally {
        setLoading(false);
      }
    };
    if (token) load();
  }, [token]);

  if (loading) return <div className="container py-5 text-center text-muted">Loading your learning dashboard...</div>;

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">My Learning</h2>
        <Link to="/" className="btn btn-outline-primary btn-sm">Browse Courses</Link>
      </div>

      {enrollments.length === 0 ? (
        <div className="card border-0 shadow-sm p-5 text-center">
          <h5 className="mb-2">You have not enrolled in any courses yet.</h5>
          <p className="text-muted small mb-3">Choose a course from the catalog to start watching lessons.</p>
          <div><Link to="/" className="btn btn-primary btn-sm">Explore Courses</Link></div>
        </div>
      ) : (
        <div className="row g-4">
          {enrollments.map((enr) => {
            const course = enr.course;
            if (!course) return null;
            return (
              <div className="col-md-6 col-lg-4" key={enr._id}>
                <div className="card h-100 border-0 shadow-sm course-card">
                  <img src={course.thumbnail} alt={course.title} className="card-img-top course-thumb" />
                  <div className="card-body d-flex flex-column">
                    <span className="badge bg-primary-subtle text-primary align-self-start mb-2">
                      {course.category}
                    </span>
                    <h5 className="fw-bold mb-1">{course.title}</h5>
                    <p className="small text-muted mb-3">
                      {enr.completedLessons.length} / {course.lessons?.length || 0} lessons completed
                    </p>
                    <div className="progress mb-3 mt-auto" style={{ height: '8px' }}>
                      <div
                        className={`progress-bar ${enr.progress === 100 ? 'bg-success' : 'bg-primary'}`}
                        style={{ width: `${enr.progress}%` }}
                      />
                    </div>
                    <Link to={`/course/${course._id}`} className="btn btn-primary btn-sm w-100 fw-semibold">
                      <i className="bi bi-play-fill me-1"></i>
                      {enr.progress === 100 ? 'Review Course' : `Resume Learning (${enr.progress}%)`}
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
