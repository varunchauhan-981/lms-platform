import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CourseCard from '../components/CourseCard';
import { API, authHeaders } from '../services/api';

export default function Home({ user, token, showToast }) {
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (category !== 'All') params.append('category', category);
      if (level !== 'All') params.append('level', level);

      const res = await fetch(`${API}/courses?${params.toString()}`);
      const data = await res.json();
      setCourses(Array.isArray(data) ? data : []);
    } catch {
      showToast('Failed to load courses. Is the backend running?', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const fetchMyEnrollments = async () => {
    if (!token) return setEnrollments([]);
    try {
      const res = await fetch(`${API}/enrollments/my`, { headers: authHeaders(token) });
      if (res.ok) setEnrollments(await res.json());
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [category, level]);

  useEffect(() => {
    fetchMyEnrollments();
  }, [token]);

  const handleEnroll = async (courseId) => {
    if (!user) {
      showToast('Please login to enroll in a course', 'warning');
      return navigate('/login');
    }
    try {
      const res = await fetch(`${API}/enrollments`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({ courseId })
      });
      const data = await res.json();
      if (!res.ok) return showToast(data.message || 'Could not enroll', 'danger');
      showToast('Enrolled successfully!', 'success');
      navigate(`/course/${courseId}`);
    } catch {
      showToast('Enrollment failed', 'danger');
    }
  };

  const getEnrollment = (courseId) =>
    enrollments.find((e) => e.course && e.course._id === courseId);

  return (
    <div className="container py-4">
      <div className="bg-primary text-white rounded-4 p-4 p-md-5 mb-4 shadow-sm">
        <h1 className="fw-bold mb-2">LearnHub LMS</h1>
        <p className="lead mb-0 opacity-75">
          Watch instructor-led video lessons, track your course progress, and manage full courses dynamically.
        </p>
      </div>

      <div className="row g-2 mb-4 align-items-center">
        <div className="col-md-5">
          <div className="input-group">
            <input
              type="text"
              className="form-control"
              placeholder="Search courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchCourses()}
            />
            <button className="btn btn-dark" onClick={fetchCourses}>
              <i className="bi bi-search"></i>
            </button>
          </div>
        </div>
        <div className="col-md-4">
          <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="All">All Categories</option>
            <option value="Web Development">Web Development</option>
            <option value="Database">Database</option>
            <option value="Frontend">Frontend</option>
            <option value="Backend">Backend</option>
          </select>
        </div>
        <div className="col-md-3">
          <select className="form-select" value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="All">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5 text-muted">Loading courses...</div>
      ) : courses.length === 0 ? (
        <div className="alert alert-light text-center border">No courses found.</div>
      ) : (
        <div className="row g-4">
          {courses.map((course) => {
            const enr = getEnrollment(course._id);
            return (
              <div className="col-md-6 col-lg-4" key={course._id}>
                <CourseCard
                  course={course}
                  isEnrolled={Boolean(enr)}
                  progress={enr?.progress || 0}
                  onEnroll={handleEnroll}
                  onOpen={() => navigate(`/course/${course._id}`)}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
