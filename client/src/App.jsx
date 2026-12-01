import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import NotFound from './pages/NotFound';

// Routes for each user story are added sprint by sprint:
// Sprint 1: /register, /login, /doctors, /doctors/:id
// Sprint 2: /book/:doctorId, /my-appointments
// Sprint 3: /doctor/schedule, /doctor/today
// Sprint 4: /admin/*, /front-desk
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
