import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, FileText, Video } from 'lucide-react';
import { api, DEFAULT_DOCTOR_ID } from '../api/client';
import VideoCallModal from '../components/VideoCallModal.jsx';

export default function DoctorPanel() {
  const [doctorId, setDoctorId] = useState(DEFAULT_DOCTOR_ID);
  const [doctors, setDoctors] = useState([]);
  const [queue, setQueue] = useState([]);
  const [selected, setSelected] = useState(null);
  const [logs, setLogs] = useState([]);
  const [callOpen, setCallOpen] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [docList, q, l] = await Promise.all([
        api.listDoctors(),
        api.getDoctorQueue(doctorId),
        api.getAuditLogs(doctorId),
      ]);
      setDoctors(docList);
      setQueue(q);
      setLogs(l);
    } catch (err) {
      setError(err.message || 'Failed to load doctor data');
    } finally {
      setLoading(false);
    }
  }, [doctorId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openPatient = async (entry) => {
    setSelected(entry);
    try {
      await api.viewPatient(doctorId, entry.patient_id); // audit log with mock IP
      const l = await api.getAuditLogs(doctorId);
      setLogs(l);
    } catch (err) {
      setError(err.message || 'Audit log failed');
    }
  };

  const closeQueue = async () => {
    try {
      await api.closeQueue(doctorId);
      setSelected(null);
      await loadAll();
    } catch (err) {
      setError(err.message || 'Could not close queue');
    }
  };

  return (
    <div className="space-y-6">
      <section className="card flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-brand-600 font-semibold">
            Doctor Panel
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">Patient Queue</h1>
          <p className="text-sm text-slate-500 mt-1">
            {queue.length} patient{queue.length === 1 ? '' : 's'} waiting · every record view is
            audit-logged.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={doctorId}
            onChange={(e) => setDoctorId(Number(e.target.value))}
            className="input w-auto"
          >
            {(doctors.length ? doctors : [{ id: 1, name: 'Doctor' }]).map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} · {d.specialty}
              </option>
            ))}
          </select>
          <button onClick={loadAll} className="btn-ghost">
            Refresh
          </button>
          <button onClick={closeQueue} className="btn-danger">
            <CheckCircle2 size={16} /> Close Queue
          </button>
        </div>
      </section>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm px-4 py-3">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="card">
          <h2 className="font-bold text-slate-900 mb-4">Waiting patients</h2>
          {loading && <p className="text-sm text-slate-400">Loading…</p>}
          {!loading && queue.length === 0 && (
            <p className="text-sm text-slate-400">Queue is empty. 🎉</p>
          )}
          <ul className="space-y-2">
            {queue.map((entry) => (
              <li key={entry.patient_id}>
                <button
                  onClick={() => openPatient(entry)}
                  className={`w-full text-left rounded-xl border p-3 transition ${
                    selected?.patient_id === entry.patient_id
                      ? 'border-brand-400 bg-brand-50'
                      : 'border-slate-100 hover:border-brand-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-800">{entry.patient_name}</p>
                      <p className="text-xs text-slate-500">
                        #{entry.patient_id} · {entry.age ?? '—'}y {entry.gender ?? ''}
                      </p>
                    </div>
                    <span className="text-xs bg-amber-50 text-amber-700 px-2 py-1 rounded-full font-semibold">
                      {entry.reports.length} report{entry.reports.length === 1 ? '' : 's'}
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2 className="font-bold text-slate-900 mb-4">Patient detail</h2>
          {!selected && <p className="text-sm text-slate-400">Select a patient from the queue.</p>}
          {selected && (
            <div className="space-y-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="font-semibold text-slate-800">{selected.patient_name}</p>
                <p className="text-xs text-slate-500">
                  Patient #{selected.patient_id} · {selected.age ?? '—'}y {selected.gender ?? ''}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-500 mb-2">Lab reports</p>
                <ul className="space-y-2">
                  {selected.reports.map((r) => (
                    <li
                      key={r.id}
                      className="flex items-center justify-between border border-slate-100 rounded-xl px-3 py-2"
                    >
                      <span className="text-sm text-slate-700 flex items-center gap-2">
                        <FileText size={14} /> Report #{r.id}
                      </span>
                      <a
                        href={api.fileUrl(r.pdf_url)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-brand-700 hover:underline"
                      >
                        Open PDF
                      </a>
                    </li>
                  ))}
                  {selected.reports.length === 0 && (
                    <p className="text-xs text-slate-400">No reports attached.</p>
                  )}
                </ul>
              </div>

              <button className="btn-primary" onClick={() => setCallOpen(true)}>
                <Video size={16} /> Start Video Call
              </button>
            </div>
          )}
        </section>
      </div>

      <section className="card">
        <h2 className="font-bold text-slate-900 mb-4">Recent audit trail</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate-400">
                <th className="py-2 pr-4">Time</th>
                <th className="py-2 pr-4">Patient</th>
                <th className="py-2 pr-4">Action</th>
                <th className="py-2">IP</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-t border-slate-100">
                  <td className="py-2 pr-4 text-slate-500 whitespace-nowrap">
                    {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
                  </td>
                  <td className="py-2 pr-4">#{log.patient_id}</td>
                  <td className="py-2 pr-4 text-slate-600">{log.action}</td>
                  <td className="py-2 text-slate-500">{log.ip_address}</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-4 text-slate-400 text-sm">
                    No audit entries yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <VideoCallModal
        open={callOpen}
        onClose={() => setCallOpen(false)}
        peerName={selected?.patient_name || 'Patient'}
      />
    </div>
  );
}