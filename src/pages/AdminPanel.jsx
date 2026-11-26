export default function AdminPanel() {
  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Admin Panel</h2>
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow border">Total Users: 1,204</div>
        <div className="bg-white p-6 rounded-lg shadow border">Active Doctors: 45</div>
        <div className="bg-white p-6 rounded-lg shadow border">AI Handoffs Today: 12</div>
      </div>
    </div>
  );
}