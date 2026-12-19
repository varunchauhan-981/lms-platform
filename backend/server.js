require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { checkMySQLConnection } = require('./config/mysql');

const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const enrollmentRoutes = require('./routes/enrollmentRoutes');

connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.send('LMS API is running...'));

app.get('/api/mysql/status', async (req, res) => {
  const status = await checkMySQLConnection();
  res.json({
    ...status,
    schemaFile: 'backend/schema.sql',
    tables: ['users', 'courses', 'lessons', 'enrollments'],
    relationships: [
      'lessons.course_id -> courses.id (N:1)',
      'enrollments.user_id -> users.id (N:1)',
      'enrollments.course_id -> courses.id (N:1)'
    ]
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`LMS Server running on http://localhost:${PORT}`));
