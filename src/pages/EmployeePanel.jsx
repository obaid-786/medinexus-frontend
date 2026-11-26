import { useEffect, useState } from 'react';

export default function EmployeePanel() {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8000/ws/employee');
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'HANDOFF_REQUEST') {
        setAlerts((prev) => [...prev, data]);
        // Trigger a sound or browser notification here
      }
    };

    return () => ws.close();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Employee Support Panel</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {alerts.map((alert, idx) => (
          <div key={idx} className="bg-red-50 border border-red-200 p-4 rounded-lg shadow">
            <h2 className="font-bold text-red-700">Live Chat Handoff Required!</h2>
            <p className="text-sm text-gray-600 mb-2">Patient ID: {alert.patient_id}</p>
            <div className="bg-white p-3 rounded border h-32 overflow-y-auto text-sm">
              {alert.transcript.map((msg, i) => (
                <p key={i}><strong>{msg.role}:</strong> {msg.content}</p>
              ))}
            </div>
            <button className="mt-3 bg-red-600 text-white px-4 py-2 rounded w-full hover:bg-red-700">
              Accept Chat Transfer
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}