const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { protect, isAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/courses
router.get('/', async (req, res) => {
  try {
    const { search, category, level } = req.query;
    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (level && level !== 'All') filter.level = level;
    if (search) {
      filter.$or = [
        { title: { $regex: search,$options: 'i' } },
        { description: { $regex: search,$options: 'i' } }
      ];
    }
    const courses = await Course.find(filter).sort({ createdAt: -1 });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/courses/analytics (MongoDB Aggregation)
router.get('/analytics', protect, isAdmin, async (req, res) => {
  try {
    const byCategory = await Course.aggregate([
      {
        $group: {
          _id: '$category',
          totalCourses: { $sum: 1 },
          totalLessons: { $sum: { $size: '$lessons' } }
        }
      },
      { $sort: { totalCourses: -1 } }
    ]);

    const enrollmentStats = await Enrollment.aggregate([
      {
        $group: {
          _id: '$course',
          enrolledStudents: { $sum: 1 },
          avgProgress: { $avg: '$progress' }
        }
      },
      {
        $lookup: {
          from: 'courses',
          localField: '_id',
          foreignField: '_id',
          as: 'courseInfo'
        }
      },
      { $unwind: '$courseInfo' },
      {
        $project: {
          _id: 0,
          courseId: '$_id',
          title: '$courseInfo.title',
          enrolledStudents: 1,
          avgProgress: { $round: ['$avgProgress', 1] }
        }
      }
    ]);

    res.json({ byCategory, enrollmentStats });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/courses/:id
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/courses (Admin)
router.post('/', protect, isAdmin, async (req, res) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json(course);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// POST /api/courses/:id/lessons (Admin adds a video lesson)
router.post('/:id/lessons', protect, isAdmin, async (req, res) => {
  try {
    const { title, duration, videoUrl, content } = req.body;
    if (!title) return res.status(400).json({ message: 'Lesson title is required' });

    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    course.lessons.push({
      title: title.trim(),
      duration: (duration || '15 min').trim(),
      videoUrl: (videoUrl || '').trim(),
      content: (content || 'Watch the lesson video and mark complete when finished.').trim()
    });
    await course.save();

    res.status(201).json(course);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/courses/:id/lessons/:lessonId (Admin removes a lesson)
router.delete('/:id/lessons/:lessonId', protect, isAdmin, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    course.lessons = course.lessons.filter(
      (l) => l._id.toString() !== req.params.lessonId
    );
    await course.save();
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/courses/:id (Admin)
router.put('/:id', protect, isAdmin, async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/courses/:id (Admin)
router.delete('/:id', protect, isAdmin, async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    await Enrollment.deleteMany({ course: req.params.id });
    res.json({ message: 'Course deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
