import { Routes, Route, useLocation } from 'react-router-dom';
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
import NotFound from './pages/NotFound';

// Routes for each user story are added sprint by sprint:
// Sprint 1: /register, /login, /doctors, /doctors/:id
// Sprint 2: /book/:doctorId, /my-appointments
// Sprint 3: /doctor/schedule, /doctor/today
// Sprint 4: /admin/*, /front-desk
export default function App() {
  const { pathname } = useLocation();

  return (
    <>
      <Navbar />
      {/* key = path, so each new page fades in */}
      <div key={pathname} className="animate-fade">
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
          <Route path="/notifications" element={<ProtectedRoute roles={['admin', 'receptionist']}><Notifications /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </>
  );
}
