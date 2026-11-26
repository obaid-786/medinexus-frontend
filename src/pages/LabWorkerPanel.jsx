import { useCallback, useEffect, useState } from 'react';
import { FlaskConical, UploadCloud } from 'lucide-react';
import { api, DEFAULT_LAB_WORKER_ID } from '../api/client';

export default function LabWorkerPanel() {
  const [patients, setPatients] = useState([]);
  const [reports, setReports] = useState([]);
  const [patientId, setPatientId] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [p, r] = await Promise.all([api.listPatients(), api.listLabReports()]);
      setPatients(p);
      setReports(r);
      if (!patientId && p.length) setPatientId(String(p[0].id));
    } catch (err) {
      setError(err.message || 'Failed to load data');
    }
  }, [patientId]);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!patientId || !file) {
      setError('Select a patient and a PDF file.');
      return;
    }
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append('patient_id', patientId);
      formData.append('lab_worker_id', String(DEFAULT_LAB_WORKER_ID));
      formData.append('file', file);
      await api.uploadLabReport(formData);
      setFile(null);
      e.target.reset();
      setMessage('Report uploaded successfully.');
      await load();
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="card">
        <p className="text-xs uppercase tracking-widest text-brand-600 font-semibold">
          Lab Worker Panel
        </p>
        <h1 className="text-2xl font-bold text-slate-900 mt-1">Upload Lab Report</h1>
        <p className="text-sm text-slate-500 mt-1">
          Attach a PDF report to a patient record. Patients can then forward it to a doctor.
        </p>
      </section>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm px-4 py-3">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm px-4 py-3">
          {message}
        </div>
      )}

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={submit} className="card space-y-4">
          <div>
            <label className="label">Patient</label>
            <select
              className="input"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  #{p.id} — {p.name} ({p.age}y {p.gender})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">PDF file</label>
            <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center">
              <UploadCloud className="mx-auto text-brand-500" size={28} />
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="mt-3 block w-full text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-brand-700 file:font-semibold"
              />
              {file && <p className="text-xs text-slate-500 mt-2">Selected: {file.name}</p>}
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? 'Uploading…' : 'Upload report'}
          </button>
        </form>

        <div className="card">
          <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <FlaskConical size={18} /> Recent uploads
          </h2>
          <ul className="space-y-2 max-h-96 overflow-y-auto">
            {reports.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between border border-slate-100 rounded-xl px-3 py-2"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Report #{r.id} · Patient #{r.patient_id}
                  </p>
                  <p className="text-xs text-slate-500">{r.status}</p>
                </div>
                <a
                  href={api.fileUrl(r.pdf_url)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-brand-700 hover:underline"
                >
                  View
                </a>
              </li>
            ))}
            {reports.length === 0 && (
              <p className="text-sm text-slate-400">No uploads yet.</p>
            )}
          </ul>
        </div>
      </section>
    </div>
  );
}