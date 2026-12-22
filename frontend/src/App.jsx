
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import Navbar from './components/Navbar';
import MemberList from './pages/MemberList';
import Register from './pages/Register';
import AddMember from './pages/AddMember';
import Login from './pages/Login';
import Attendance from './pages/Attendance';
import { useAuth } from './useAuth';

import './App.css';

function RequireRole({ roles, children }) {
  const location = useLocation();
  const { user, loading, error } = useAuth();

  if (loading) {
    return <main className="page-content"><p className="message">Memeriksa sesi login...</p></main>;
  }

  if (!user) {
    if (error) {
      return (
        <main className="page-content">
          <p className="message error" role="alert">{error}</p>
        </main>
      );
    }
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!roles.includes(user.role)) {
    return <Navigate to="/login/member" replace />;
  }

  return children;
}

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route
          path="/"
          element={
            <RequireRole roles={['owner', 'member']}>
              <MemberList />
            </RequireRole>
          }
        />
        <Route path="/register" element={<Register />} />
        <Route
          path="/members/new"
          element={
            <RequireRole roles={['owner']}>
              <AddMember />
            </RequireRole>
          }
        />
        <Route
          path="/members/:id/edit"
          element={
            <RequireRole roles={['owner']}>
              <AddMember />
            </RequireRole>
          }
        />
        <Route
          path="/attendance"
          element={
            <RequireRole roles={['owner', 'member']}>
              <Attendance />
            </RequireRole>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/login/:role" element={<Login />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
