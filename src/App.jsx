import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import PatientPanel from './pages/PatientPanel.jsx';
import DoctorPanel from './pages/DoctorPanel.jsx';
import LabWorkerPanel from './pages/LabWorkerPanel.jsx';
import EmployeePanel from './pages/EmployeePanel.jsx';
import AdminPanel from './pages/AdminPanel.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/patient" replace />} />
        <Route path="/patient" element={<PatientPanel />} />
        <Route path="/doctor" element={<DoctorPanel />} />
        <Route path="/lab" element={<LabWorkerPanel />} />
        <Route path="/employee" element={<EmployeePanel />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="*" element={<Navigate to="/patient" replace />} />
      </Route>
    </Routes>
  );
}