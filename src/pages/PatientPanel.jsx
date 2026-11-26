import { CalendarDays, FlaskConical, Pill, ArrowRight } from 'lucide-react';
import ChatWidget from '../components/ChatWidget';

export default function PatientPanel() {
  const actions = [
    { title: 'Book Appointment', desc: 'Consult with our top doctors', icon: CalendarDays, color: 'text-blue-600', bg: 'bg-blue-100' },
    { title: 'Book Lab Test', desc: 'Schedule pathology & blood tests', icon: FlaskConical, color: 'text-green-600', bg: 'bg-green-100' },
    { title: 'Buy Medicine', desc: 'Order prescriptions online', icon: Pill, color: 'text-purple-600', bg: 'bg-purple-100' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Patient Dashboard</h1>
        <p className="mt-2 text-gray-600">Welcome back! What would you like to do today?</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {actions.map((action, idx) => (
          <div key={idx} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow cursor-pointer group">
            <div className={`w-12 h-12 rounded-lg ${action.bg} flex items-center justify-center mb-4`}>
              <action.icon className={`w-6 h-6 ${action.color}`} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">{action.title}</h3>
            <p className="text-sm text-gray-500 mt-1 mb-4">{action.desc}</p>
            <div className="flex items-center text-blue-600 text-sm font-medium group-hover:translate-x-1 transition-transform">
              Get Started <ArrowRight className="w-4 h-4 ml-1" />
            </div>
          </div>
        ))}
      </div>

      <ChatWidget patientId="PAT-12345" />
    </div>
  );
}