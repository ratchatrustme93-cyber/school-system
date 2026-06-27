import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Users from './pages/admin/Users';
import AcademicYears from './pages/admin/AcademicYears';
import Classrooms from './pages/admin/Classrooms';
import Subjects from './pages/admin/Subjects';
import Enrollments from './pages/admin/Enrollments';
import Attendance from './pages/Attendance';
import Grades from './pages/Grades';
import Announcements from './pages/Announcements';
import Transcript from './pages/Transcript';
import AttendanceSummary from './pages/AttendanceSummary';
import StudentLogs from './pages/StudentLogs';
import StudentProfile from './pages/StudentProfile';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard"          element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/announcements"      element={<ProtectedRoute><Announcements /></ProtectedRoute>} />
          <Route path="/users"              element={<ProtectedRoute roles={['ADMIN']}><Users /></ProtectedRoute>} />
          <Route path="/academic-years"     element={<ProtectedRoute roles={['ADMIN']}><AcademicYears /></ProtectedRoute>} />
          <Route path="/classrooms"         element={<ProtectedRoute roles={['ADMIN']}><Classrooms /></ProtectedRoute>} />
          <Route path="/subjects"           element={<ProtectedRoute roles={['ADMIN']}><Subjects /></ProtectedRoute>} />
          <Route path="/enrollments"        element={<ProtectedRoute roles={['ADMIN']}><Enrollments /></ProtectedRoute>} />
          <Route path="/attendance"         element={<ProtectedRoute roles={['ADMIN', 'TEACHER']}><Attendance /></ProtectedRoute>} />
          <Route path="/attendance-summary" element={<ProtectedRoute roles={['ADMIN', 'TEACHER']}><AttendanceSummary /></ProtectedRoute>} />
          <Route path="/grades"             element={<ProtectedRoute><Grades /></ProtectedRoute>} />
          <Route path="/transcript"         element={<ProtectedRoute><Transcript /></ProtectedRoute>} />
          <Route path="/student-logs"       element={<ProtectedRoute><StudentLogs /></ProtectedRoute>} />
          <Route path="/students/:id"       element={<ProtectedRoute><StudentProfile /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
