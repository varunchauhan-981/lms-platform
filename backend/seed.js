require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    const adminEmail = 'admin@lms.com';
    const studentEmail = 'student@lms.com';

    if (!(await User.findOne({ email: adminEmail }))) {
      await User.create({
        name: 'Admin Instructor',
        email: adminEmail,
        password: await bcrypt.hash('admin123', 10),
        role: 'admin'
      });
    }

    if (!(await User.findOne({ email: studentEmail }))) {
      await User.create({
        name: 'Demo Student',
        email: studentEmail,
        password: await bcrypt.hash('student123', 10),
        role: 'student'
      });
    }

    // Clear old empty/static courses so new video courses appear cleanly
    await Enrollment.deleteMany({});
    await Course.deleteMany({});

    await Course.insertMany([
      {
        title: 'Sigma Web Development (CodeWithHarry Style)',
        description: 'Complete beginner-to-advanced web development with HTML, CSS, JavaScript, and real projects.',
        category: 'Web Development',
        instructor: 'CodeWithHarry (Demo)',
        duration: '8 Weeks',
        level: 'Beginner',
        thumbnail: 'https://placehold.co/600x340/0d6efd/ffffff?text=Sigma+Web+Dev',
        lessons: [
          {
            title: 'Installing VS Code & How Websites Work',
            duration: '22 min',
            videoUrl: 'https://www.youtube.com/watch?v=tVzUXW6siu0',
            content: 'Understand how browsers, servers, and VS Code work together.'
          },
          {
            title: 'Your First HTML Website',
            duration: '28 min',
            videoUrl: 'https://www.youtube.com/watch?v=kJEsTjH5mVg',
            content: 'Build your first structured HTML page from scratch.'
          },
          {
            title: 'Introduction to JavaScript & Setup',
            duration: '25 min',
            videoUrl: 'https://www.youtube.com/watch?v=ER9SspLe4Hg',
            content: 'Learn variables, console output, and JS execution basics.'
          },
          {
            title: 'JavaScript Full Course in Hindi (One Shot)',
            duration: '3 hr 44 min',
            videoUrl: 'https://www.youtube.com/watch?v=hKB-YGF14SY',
            content: 'Deep dive into DOM manipulation, events, and async JavaScript.'
          }
        ]
      },
      {
        title: 'JavaScript & DSA Concepts (Coder Army Style)',
        description: 'Understand how JavaScript works under the hood and build strong DSA fundamentals.',
        category: 'Backend',
        instructor: 'Coder Army (Demo)',
        duration: '6 Weeks',
        level: 'Intermediate',
        thumbnail: 'https://placehold.co/600x340/198754/ffffff?text=JS+%26+DSA',
        lessons: [
          {
            title: 'Introduction to JavaScript (Under the Hood)',
            duration: '35 min',
            videoUrl: 'https://www.youtube.com/watch?v=611_04Ml25c',
            content: 'Execution context, call stack, and memory allocation explained.'
          },
          {
            title: 'Introduction to Dynamic Programming',
            duration: '40 min',
            videoUrl: 'https://www.youtube.com/watch?v=_kio3U6CV2c',
            content: 'Master overlapping subproblems and memoization basics.'
          }
        ]
      },
      {
        title: 'Database Design & SQL Mastery',
        description: 'Learn relational database normalization (3NF), SQL joins, and MongoDB aggregation pipelines.',
        category: 'Database',
        instructor: 'Varun Singh Chauhan',
        duration: '5 Weeks',
        level: 'Beginner',
        thumbnail: 'https://placehold.co/600x340/6f42c1/ffffff?text=SQL+%26+MongoDB',
        lessons: [
          {
            title: 'SQL & Relational Databases Overview',
            duration: '30 min',
            videoUrl: 'https://www.youtube.com/watch?v=hlGoQC332VM',
            content: 'Primary keys, foreign keys, and 3NF schema design.'
          },
          {
            title: 'MongoDB Aggregation Pipelines',
            duration: '35 min',
            videoUrl: 'https://www.youtube.com/watch?v=hKB-YGF14SY',
            content: 'Group, lookup, and project analytics data using Mongoose.'
          }
        ]
      }
    ]);

    console.log('Video courses uploaded to MongoDB successfully!');
    console.log('Admin login: admin@lms.com / admin123');
    console.log('Student login: student@lms.com / student123');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedData();
