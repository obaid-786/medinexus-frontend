export default function DoctorPanel() {
  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Doctor Dashboard</h2>
      <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
        <h3 className="text-lg font-semibold mb-2">Today's Appointments</h3>
        <p className="text-gray-500">No appointments scheduled yet.</p>
      </div>
    </div>
  );
}