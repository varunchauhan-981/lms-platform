const express = require('express');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const { protect, isAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/enrollments (Enroll student in course)
router.post('/', protect, async (req, res) => {
  try {
    const { courseId } = req.body;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const existing = await Enrollment.findOne({ student: req.user._id, course: courseId });
    if (existing) return res.status(400).json({ message: 'Already enrolled in this course' });

    const enrollment = await Enrollment.create({
      student: req.user._id,
      course: courseId,
      completedLessons: [],
      progress: 0
    });
    const populated = await enrollment.populate('course');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/enrollments/my (Student's enrolled courses)
router.get('/my', protect, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate('course')
      .sort({ createdAt: -1 });
    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/enrollments/:courseId/progress (Toggle lesson completion)
router.patch('/:courseId/progress', protect, async (req, res) => {
  try {
    const { lessonId } = req.body;
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: req.params.courseId
    }).populate('course');

    if (!enrollment) return res.status(404).json({ message: 'Enrollment not found' });

    const idx = enrollment.completedLessons.indexOf(lessonId);
    if (idx > -1) {
      enrollment.completedLessons.splice(idx, 1);
    } else {
      enrollment.completedLessons.push(lessonId);
    }

    const totalLessons = enrollment.course.lessons.length || 1;
    enrollment.progress = Math.round((enrollment.completedLessons.length / totalLessons) * 100);
    await enrollment.save();

    res.json(enrollment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/enrollments/all (Admin view of student enrollments)
router.get('/all', protect, isAdmin, async (req, res) => {
  try {
    const enrollments = await Enrollment.find()
      .populate('student', 'name email role')
      .populate('course', 'title category')
      .sort({ createdAt: -1 });
    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
