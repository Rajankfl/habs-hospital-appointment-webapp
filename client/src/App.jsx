import { lazy } from 'react';
import { Navigate, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Doctors from './pages/Doctors';
import DoctorProfile from './pages/DoctorProfile';
import BookAppointment from './pages/BookAppointment';
import MyAppointments from './pages/MyAppointments';
import DoctorSchedule from './pages/DoctorSchedule';
import DoctorToday from './pages/DoctorToday';
import Notifications from './pages/Notifications';
import FrontDesk from './pages/FrontDesk';
import WalkInBooking from './pages/WalkInBooking';
import NotFound from './pages/NotFound';
import AdminLayout from './components/admin/AdminLayout';

// Admin pages are only downloaded when an admin opens them (they include the chart library)
const AdminReports = lazy(() => import('./pages/admin/AdminReports'));
const AdminDepartments = lazy(() => import('./pages/admin/AdminDepartments'));
const AdminDoctors = lazy(() => import('./pages/admin/AdminDoctors'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminActivity = lazy(() => import('./pages/admin/AdminActivity'));

// Routes for each user story are added sprint by sprint:
// Sprint 1: /register, /login, /doctors, /doctors/:id
// Sprint 2: /book/:doctorId, /my-appointments
// Sprint 3: /doctor/schedule, /doctor/today
// Sprint 4: /admin/* (reports, departments, doctors, users, activity), /front-desk, /front-desk/book
export default function App() {
  const { pathname } = useLocation();
  // admin tabs fade on their own (AdminLayout), so the whole admin panel counts as one page here
  const pageKey = pathname.startsWith('/admin') ? '/admin' : pathname;

  return (
    <>
      <Navbar />
      {/* key = path, so each new page fades in */}
      <div key={pageKey} className="animate-fade">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/doctors/:id" element={<DoctorProfile />} />
          <Route path="/book/:doctorId" element={<ProtectedRoute roles={['patient']}><BookAppointment /></ProtectedRoute>} />
          <Route path="/my-appointments" element={<ProtectedRoute roles={['patient']}><MyAppointments /></ProtectedRoute>} />
          <Route path="/doctor/schedule" element={<ProtectedRoute roles={['doctor']}><DoctorSchedule /></ProtectedRoute>} />
          <Route path="/doctor/today" element={<ProtectedRoute roles={['doctor']}><DoctorToday /></ProtectedRoute>} />
          <Route path="/front-desk" element={<ProtectedRoute roles={['receptionist']}><FrontDesk /></ProtectedRoute>} />
          <Route path="/front-desk/book" element={<ProtectedRoute roles={['receptionist']}><WalkInBooking /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute roles={['admin', 'receptionist']}><Notifications /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="reports" replace />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="departments" element={<AdminDepartments />} />
            <Route path="doctors" element={<AdminDoctors />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="activity" element={<AdminActivity />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </>
  );
}
