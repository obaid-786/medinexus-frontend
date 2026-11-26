import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function normalise(vitals) {
  return (vitals || []).map((v) => {
    const [systolic, diastolic] = String(v.blood_pressure || '0/0')
      .split('/')
      .map((n) => Number(n) || 0);
    return {
      ...v,
      systolic,
      diastolic,
      label: String(v.date || '').slice(5),
    };
  });
}

export default function VitalsChart({ vitals = [] }) {
  const data = normalise(vitals);

  if (data.length === 0) {
    return (
      <div className="h-64 grid place-items-center text-sm text-slate-400">
        No vitals recorded yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <div className="bg-slate-50/60 rounded-2xl p-4">
        <p className="text-sm font-semibold text-slate-700 mb-2">Blood Pressure (mmHg)</p>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" fontSize={11} stroke="#94a3b8" />
              <YAxis fontSize={11} stroke="#94a3b8" domain={[60, 180]} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="systolic"
                name="Systolic"
                stroke="#0d9488"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="diastolic"
                name="Diastolic"
                stroke="#f59e0b"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-slate-50/60 rounded-2xl p-4">
        <p className="text-sm font-semibold text-slate-700 mb-2">Blood Sugar (mg/dL)</p>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" fontSize={11} stroke="#94a3b8" />
              <YAxis fontSize={11} stroke="#94a3b8" domain={[60, 200]} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="sugar_level"
                name="Sugar"
                stroke="#8b5cf6"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="heart_rate"
                name="Heart rate"
                stroke="#ef4444"
                strokeWidth={2}
                strokeDasharray="5 4"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}