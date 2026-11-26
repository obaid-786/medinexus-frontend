import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { api } from '../api/client';

export default function AdminPanel() {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setLogs(await api.getAllAuditLogs());
    } catch (err) {
      setError(err.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <section className="card flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-brand-600 font-semibold">
            Admin Panel
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1 flex items-center gap-2">
            <ShieldCheck size={22} /> Audit Log Explorer
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Every patient-record access is recorded with a mock source IP.
          </p>
        </div>
        <button onClick={load} className="btn-ghost">
          <RefreshCw size={14} /> Refresh
        </button>
      </section>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm px-4 py-3">
          {error}
        </div>
      )}

      <section className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-slate-400">
              <th className="py-2 pr-4">ID</th>
              <th className="py-2 pr-4">Timestamp</th>
              <th className="py-2 pr-4">Doctor</th>
              <th className="py-2 pr-4">Patient</th>
              <th className="py-2 pr-4">Action</th>
              <th className="py-2">IP</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="py-2 pr-4 text-slate-500">#{log.id}</td>
                <td className="py-2 pr-4 text-slate-500 whitespace-nowrap">
                  {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
                </td>
                <td className="py-2 pr-4">{log.doctor_id ?? '—'}</td>
                <td className="py-2 pr-4">{log.patient_id ?? '—'}</td>
                <td className="py-2 pr-4 text-slate-600">{log.action}</td>
                <td className="py-2 text-slate-500">{log.ip_address}</td>
              </tr>
            ))}
            {!loading && logs.length === 0 && (
              <tr>
                <td colSpan={6} className="py-6 text-center text-slate-400">
                  No audit entries recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {loading && <p className="text-sm text-slate-400 mt-3">Loading audit logs…</p>}
      </section>
    </div>
  );
}