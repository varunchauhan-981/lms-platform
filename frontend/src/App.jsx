import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CoursePlayer from './pages/CoursePlayer';

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('lms_user')) || null);
  const [token, setToken] = useState(() => localStorage.getItem('lms_token') || '');
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2600);
  };

  const handleAuthSuccess = (data) => {
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem('lms_user', JSON.stringify(data.user));
    localStorage.setItem('lms_token', data.token);
  };

  const handleLogout = () => {
    setUser(null);
    setToken('');
    localStorage.removeItem('lms_user');
    localStorage.removeItem('lms_token');
    showToast('Logged out', 'info');
  };

  return (
    <BrowserRouter>
      <Navbar user={user} onLogout={handleLogout} />

      {toast && (
        <div
          className={`alert alert-${toast.type} shadow position-fixed bottom-0 end-0 m-3 py-2 px-3`}
          style={{ zIndex: 1080 }}
        >
          {toast.message}
        </div>
      )}

      <Routes>
        <Route path="/" element={<Home user={user} token={token} showToast={showToast} />} />
        <Route path="/login" element={<Login onAuthSuccess={handleAuthSuccess} showToast={showToast} />} />
        <Route path="/register" element={<Register onAuthSuccess={handleAuthSuccess} showToast={showToast} />} />
        <Route path="/course/:id" element={<CoursePlayer user={user} token={token} showToast={showToast} />} />
        <Route
          path="/dashboard"
          element={user ? <StudentDashboard token={token} showToast={showToast} /> : <Navigate to="/login" />}
        />
        <Route
          path="/admin"
          element={
            user && user.role === 'admin' ? (
              <AdminDashboard token={token} showToast={showToast} />
            ) : (
              <Navigate to="/" />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
