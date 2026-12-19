export default function CourseCard({ course, isEnrolled, progress = 0, onEnroll, onOpen }) {
  return (
    <div className="card h-100 border-0 shadow-sm course-card">
      <img
        src={course.thumbnail}
        alt={course.title}
        className="card-img-top course-thumb"
      />
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <span className="badge bg-primary-subtle text-primary">{course.category}</span>
          <span className="badge bg-secondary-subtle text-dark">{course.level}</span>
        </div>

        <h5 className="card-title fw-bold mb-1">{course.title}</h5>
        <p className="card-text text-muted small flex-grow-1">{course.description}</p>

        <div className="small text-muted mb-2 d-flex justify-content-between">
          <span><i className="bi bi-person me-1"></i>{course.instructor}</span>
          <span><i className="bi bi-clock me-1"></i>{course.duration}</span>
        </div>
        <div className="small text-muted mb-3">
          <i className="bi bi-journal-text me-1"></i>{course.lessons?.length || 0} Lessons
        </div>

        {isEnrolled ? (
          <div>
            <div className="progress mb-2" style={{ height: '8px' }}>
              <div
                className="progress-bar bg-success"
                style={{ width: `${progress}%` }}
                aria-valuenow={progress}
                aria-valuemin="0"
                aria-valuemax="100"
              />
            </div>
            <button
              className="btn btn-success btn-sm w-100 fw-semibold"
              onClick={() => onOpen && onOpen(course)}
            >
              Continue ({progress}%)
            </button>
          </div>
        ) : (
          <button
            className="btn btn-primary btn-sm w-100 fw-semibold"
            onClick={() => onEnroll && onEnroll(course._id)}
          >
            Enroll Now
          </button>
        )}
      </div>
    </div>
  );
}
