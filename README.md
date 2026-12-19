# LearnHub LMS — Online Learning Management System

A full-stack **Online Learning Management System (LMS)** built with the **MERN stack**, **Bootstrap 5**, a **normalized 3NF MySQL schema**, **JWT role-based authentication**, an **interactive video course player**, and **automated unit tests** using Vitest and React Testing Library.

---

## Live Deployment Links

- **Frontend (Vercel):** https://frontend-oxa3.vercel.app/
- **Backend API (Render):** https://lms-platform-t8ka.onrender.com
- **MySQL Status & Schema Endpoint:** https://lms-platform-t8ka.onrender.com/api/mysql/status

> **Note:** On Render's free tier, the backend may take 30–50 seconds to wake up on the first request after inactivity.

---

## Demo Login Credentials

Use the accounts below to explore both **Student** and **Admin / Instructor** workflows:

| Role | Email | Password | Access |
| :--- | :--- | :--- | :--- |
| **Admin / Instructor** | `admin@lms.com` | `admin123` | Create/delete courses, add/remove video lessons, view student enrollments, and inspect analytics |
| **Student** | `student@lms.com` | `student123` | Browse/filter courses, enroll, watch video lessons, and track completion progress |

---

## Project Overview

LearnHub LMS is designed to simulate a real-world e-learning platform (similar to Udemy/Coursera) where instructors manage structured video courses and students track their learning progress lesson by lesson.

The project is organized as a **monorepo** with separate `backend/` and `frontend/` directories, making it easy to run locally, deploy independently on Render and Vercel, and submit cleanly.

---

## Key Features

### 1. Authentication & Role-Based Access Control (RBAC)
- Secure user registration and login backed by **`bcryptjs`** password hashing and **JWT (`jsonwebtoken`)** authentication.
- Protected middleware (`protect` and `isAdmin`) restricts admin-only routes so students cannot modify courses or access instructor analytics.
- Password visibility toggle on both Login and Register forms.

### 2. Course Catalog, Search & Filtering
- Displays all available courses with thumbnails, categories, difficulty levels, instructor names, durations, and lesson counts.
- Supports keyword search and live filtering by **Category** (`Web Development`, `Database`, `Frontend`, `Backend`) and **Level** (`Beginner`, `Intermediate`, `Advanced`).

### 3. Interactive Video Course Player (`/course/:id`)
- Supports **YouTube links** (`watch?v=...`, `youtu.be/...`, and embed URLs) as well as **direct video files** (`.mp4`, `.webm`, `.ogg`) via HTML5 `<video controls>`.
- Automatically parses and embeds video URLs cleanly using `src/services/video.js`.
- Includes a clickable curriculum sidebar, **Previous / Next** lesson navigation, lesson notes, and a **Mark as Complete** toggle synced with MongoDB.

### 4. Student Learning Dashboard (`/dashboard`)
- Shows all enrolled courses in a responsive card grid.
- Displays completed vs. total lessons and a dynamic Bootstrap progress bar.
- Allows students to resume directly inside the video course player.

### 5. Admin / Instructor Dashboard (`/admin`)
- Summary metric cards showing **Total Courses**, **Total Enrollments**, and **Aggregated Categories**.
- **Course Management:** Create new courses with optional custom thumbnails and delete existing courses (which also cleans up linked enrollments).
- **Video Lesson Manager:** Add new video lessons (title, YouTube/MP4 URL, duration, notes) to any existing course or remove individual lessons.
- **Analytics:** Displays category-wise course and lesson totals calculated using **MongoDB Aggregation Pipelines** (`$group`, `$lookup`, `$unwind`, `$project`).

### 6. Dual Database Design (MongoDB + MySQL 3NF)
- **MongoDB Atlas (Mongoose):** Stores live application data across `User`, `Course` (with embedded `lessons`), and `Enrollment` collections. Uses a compound unique index on `{ student, course }` to prevent duplicate enrollments.
- **MySQL (`mysql2` + `backend/schema.sql`):** Provides a normalized **3rd Normal Form (3NF)** relational schema with foreign keys (`ON DELETE CASCADE`) and a sample multi-table `JOIN` query. Includes graceful fallback handling in `config/mysql.js` so the API remains stable on cloud hosts without a local MySQL instance.

### 7. Automated Unit Testing
- Configured with **Vitest**, **`jsdom`**, **`@testing-library/react`**, **`@testing-library/jest-dom`**, and **`@testing-library/user-event`**.
- Includes `CourseCard.test.jsx` verifying rendering, enroll button click callbacks, and enrolled progress states.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, React Router DOM, Bootstrap 5, Bootstrap Icons |
| **Testing** | Vitest, jsdom, React Testing Library |
| **Backend** | Node.js, Express.js |
| **Primary Database** | MongoDB Atlas (Mongoose ODM) |
| **Relational Database** | MySQL (`mysql2/promise` + `backend/schema.sql`) |
| **Auth & Utilities** | JSON Web Token (`jsonwebtoken`), `bcryptjs`, `dotenv`, `cors` |
| **Deployment** | Render (Backend API), Vercel (Frontend SPA) |

---

## Folder Structure

```text
lms-platform/
├── backend/
│   ├── config/
│   │   ├── db.js               # MongoDB Atlas connection
│   │   └── mysql.js            # MySQL connection pool with graceful fallback
│   ├── middleware/
│   │   └── authMiddleware.js   # JWT protect & isAdmin middleware
│   ├── models/
│   │   ├── User.js             # User schema (student / admin)
│   │   ├── Course.js           # Course & embedded video lesson schema
│   │   └── Enrollment.js       # Enrollment & progress tracking schema
│   ├── routes/
│   │   ├── authRoutes.js       # Register, login, current user endpoints
│   │   ├── courseRoutes.js     # Course CRUD, lesson CRUD & analytics aggregation
│   │   └── enrollmentRoutes.js # Enroll, progress toggle & admin enrollment view
│   ├── .env.example            # Environment variable template
│   ├── schema.sql              # Normalized 3NF MySQL schema & sample JOIN query
│   ├── seed.js                 # Database seeder (demo users & video courses)
│   ├── server.js               # Express server entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── CourseCard.jsx
│   │   │   └── CourseCard.test.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── CoursePlayer.jsx
│   │   │   ├── StudentDashboard.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── services/
│   │   │   ├── api.js          # Base API URL & auth header helper
│   │   │   └── video.js        # YouTube & MP4 URL embed parser
│   │   ├── App.jsx
│   │   ├── index.css
│   │   ├── main.jsx
│   │   └── setupTests.js
│   ├── vite.config.js          # Vite + Vitest configuration
│   └── package.json
├── .gitignore                  # Excludes node_modules, .env, dist
└── README.md
```

---

## Local Setup & Installation

### Prerequisites
- **Node.js** (v18 or later recommended)
- **npm**
- A **MongoDB Atlas** connection string (or local MongoDB instance)
- **MySQL** (optional, to run `backend/schema.sql`)

### 1. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` based on `backend/.env.example`:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DB=lms_db
```

Seed the database with demo accounts and video courses:
```bash
node seed.js
```

Start the Express API server:
```bash
node server.js
```
The backend will run at **`http://localhost:5000`**.

### 2. Frontend Setup
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
The frontend will run at **`http://localhost:5173`**.

*(By default, `src/services/api.js` connects to `http://localhost:5000/api` when `VITE_API_URL` is not set.)*

### 3. Running Unit Tests
```bash
cd frontend
npm test
```

### 4. MySQL Schema Setup (Optional)
Open `backend/schema.sql` in **MySQL Workbench** or the **MySQL CLI** and execute it to create the `lms_db` database, normalized tables (`users`, `courses`, `lessons`, `enrollments`), foreign key constraints, and run the sample `JOIN` query.

---

## REST API Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new `student` or `admin` user |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT token |
| `GET` | `/api/auth/me` | Protected | Return the currently authenticated user |

### Courses & Lessons (`/api/courses`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/courses` | Public | Fetch courses with optional `search`, `category`, and `level` query params |
| `GET` | `/api/courses/:id` | Public | Fetch a single course and its lessons |
| `GET` | `/api/courses/analytics` | Admin | Return category and enrollment stats via MongoDB aggregation |
| `POST` | `/api/courses` | Admin | Create a new course |
| `PUT` | `/api/courses/:id` | Admin | Update an existing course |
| `DELETE` | `/api/courses/:id` | Admin | Delete a course and its associated enrollments |
| `POST` | `/api/courses/:id/lessons` | Admin | Add a video lesson to a course |
| `DELETE` | `/api/courses/:id/lessons/:lessonId` | Admin | Remove a lesson from a course |

### Enrollments & Progress (`/api/enrollments`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/enrollments` | Protected | Enroll the logged-in user in a course |
| `GET` | `/api/enrollments/my` | Protected | Get all courses enrolled by the logged-in user |
| `PATCH` | `/api/enrollments/:courseId/progress` | Protected | Toggle a lesson's completion status and recalculate progress % |
| `GET` | `/api/enrollments/all` | Admin | List all student enrollments across courses |

### System Status
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Health check message (`LMS API is running...`) |
| `GET` | `/api/mysql/status` | Public | Check MySQL connection status and relational schema metadata |

---

## Deployment Configuration

### Backend (Render)
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `node server.js`
- **Environment Variables:** `PORT`, `MONGO_URI`, `JWT_SECRET` (plus optional `MYSQL_*` variables)

### Frontend (Vercel)
- **Root Directory:** `frontend`
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:**
  - `VITE_API_URL=https://lms-platform-t8ka.onrender.com/api`

---

## Security & Submission Notes

- **Secrets Excluded:** `.env` files are ignored by `.gitignore` and excluded from the submission ZIP archive. Use `backend/.env.example` as a setup template.
- **Clean Archive:** `node_modules/`, `frontend/dist/`, and `.git/` are excluded to keep the ZIP archive lightweight and easy to extract.

---

Developed by **Varun Singh Chauhan** as part of the Full-Stack Web Development Curriculum Portfolio.