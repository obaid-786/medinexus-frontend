import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import PatientPanel from './pages/PatientPanel';
import EmployeePanel from './pages/EmployeePanel';
import DoctorPanel from './pages/DoctorPanel';
import AdminPanel from './pages/AdminPanel';

function Navbar() {
  const location = useLocation();
  const links = [
    { path: '/', label: 'Patient' },
    { path: '/employee', label: 'Employee' },
    { path: '/doctor', label: 'Doctor' },
    { path: '/admin', label: 'Admin' },
  ];

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
              M
            </div>
            <span className="text-xl font-bold text-gray-800">MediCare AI</span>
          </div>
          <div className="flex space-x-1">
            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === link.path
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<PatientPanel />} />
            <Route path="/employee" element={<EmployeePanel />} />
            <Route path="/doctor" element={<DoctorPanel />} />
            <Route path="/admin" element={<AdminPanel />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;