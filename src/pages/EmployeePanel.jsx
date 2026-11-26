import { useEffect, useRef, useState } from 'react';
import { Headphones, RefreshCw } from 'lucide-react';
import { api, WS_BASE } from '../api/client';

export default function EmployeePanel() {
  const [handoffs, setHandoffs] = useState([]);
  const [selected, setSelected] = useState(null);
  const [connected, setConnected] = useState(false);
  const wsRef = useRef(null);

  const mergeHandoff = (incoming) => {
    setHandoffs((prev) => {
      const key = `${incoming.patient_id}-${incoming.timestamp}`;
      if (prev.some((h) => `${h.patient_id}-${h.timestamp}` === key)) return prev;
      return [incoming, ...prev].slice(0, 50);
    });
  };

  useEffect(() => {
    api.getHandoffs().then(setHandoffs).catch(() => {});

    const ws = new WebSocket(`${WS_BASE}/ws/employee`);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onerror = () => setConnected(false);
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'init' && Array.isArray(data.handoffs)) {
          setHandoffs(data.handoffs);
        }
        if (data.type === 'handoff') {
          mergeHandoff(data);
        }
      } catch {
        /* ignore */
      }
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, []);

  return (
    <div className="space-y-6">
      <section className="card flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-brand-600 font-semibold">
            Employee / Handoff Panel
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1 flex items-center gap-2">
            <Headphones size={22} /> Live Handoff Queue
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time alerts pushed from the Safety Critic / Handoff agents.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`text-xs font-semibold px-3 py-1 rounded-full ${
              connected ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
            }`}
          >
            {connected ? 'WebSocket connected' : 'Disconnected'}
          </span>
          <button onClick={() => api.getHandoffs().then(setHandoffs)} className="btn-ghost">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="card lg:col-span-1">
          <h2 className="font-bold text-slate-900 mb-3">Alerts ({handoffs.length})</h2>
          <ul className="space-y-2 max-h-[28rem] overflow-y-auto">
            {handoffs.map((h, idx) => (
              <li key={`${h.patient_id}-${h.timestamp}-${idx}`}>
                <button
                  onClick={() => setSelected(h)}
                  className={`w-full text-left rounded-xl border p-3 transition ${
                    selected === h
                      ? 'border-brand-400 bg-brand-50'
                      : 'border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-800">
                    {h.patient_name || `Patient #${h.patient_id}`}
                  </p>
                  <p className="text-xs text-rose-600 font-medium mt-0.5 line-clamp-2">
                    {h.reason}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {h.timestamp ? new Date(h.timestamp).toLocaleString() : ''}
                  </p>
                </button>
              </li>
            ))}
            {handoffs.length === 0 && (
              <p className="text-sm text-slate-400">No handoffs yet.</p>
            )}
          </ul>
        </section>

        <section className="card lg:col-span-2">
          <h2 className="font-bold text-slate-900 mb-3">Chat transcript</h2>
          {!selected && (
            <p className="text-sm text-slate-400">Select an alert to view the transcript.</p>
          )}
          {selected && (
            <div className="space-y-3">
              <div className="rounded-xl bg-rose-50 border border-rose-100 px-4 py-3">
                <p className="text-xs uppercase text-rose-500 font-semibold">Escalation reason</p>
                <p className="text-sm text-rose-700 font-medium">{selected.reason}</p>
                {selected.predicted_disease && (
                  <p className="text-xs text-rose-600 mt-1">
                    Predicted condition: {selected.predicted_disease}
                  </p>
                )}
              </div>

              <div className="space-y-2 max-h-[24rem] overflow-y-auto pr-1">
                {(selected.transcript || []).map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${
                        m.role === 'user'
                          ? 'bg-brand-600 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                ))}
                {(selected.transcript || []).length === 0 && (
                  <p className="text-sm text-slate-400">Transcript unavailable.</p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}