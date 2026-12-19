const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  duration: { type: String, default: '15 min' },
  videoUrl: { type: String, default: '' },
  content: { type: String, default: 'Watch the video lesson carefully and mark it complete when done.' }
});

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true, trim: true },
    instructor: { type: String, default: 'Varun Singh Chauhan' },
    duration: { type: String, default: '4 Weeks' },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    thumbnail: { type: String, default: 'https://placehold.co/600x340/0d6efd/ffffff?text=LMS+Course' },
    lessons: [lessonSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
