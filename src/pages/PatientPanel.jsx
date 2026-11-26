import { useCallback, useEffect, useState } from 'react';
import {
  CalendarPlus,
  Download,
  FileText,
  FlaskConical,
  Pill,
  Send,
  UserPlus,
} from 'lucide-react';
import { api, DEFAULT_PATIENT_ID, DEFAULT_DOCTOR_ID } from '../api/client';
import ChatWidget from '../components/ChatWidget.jsx';
import VitalsChart from '../components/VitalsChart.jsx';

export default function PatientPanel() {
  const [patientId, setPatientId] = useState(DEFAULT_PATIENT_ID);
  const [patient, setPatient] = useState(null);
  const [vitals, setVitals] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', age: '', gender: 'Female' });
  const [registering, setRegistering] = useState(false);

  const load = useCallback(async (id) => {
    setLoading(true);
    setError('');
    try {
      const [p, v, r] = await Promise.all([
        api.getPatient(id),
        api.getVitals(id),
        api.getLabReports(id),
      ]);
      setPatient(p);
      setVitals(v);
      setReports(r);
    } catch (err) {
      setError(err.message || 'Failed to load patient data');
      setPatient(null);
      setVitals([]);
      setReports([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(patientId);
  }, [patientId, load]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegistering(true);
    setError('');
    try {
      const created = await api.registerPatient({
        name: form.name.trim(),
        age: Number(form.age),
        gender: form.gender,
      });
      setForm({ name: '', age: '', gender: 'Female' });
      setPatientId(created.id);
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  const handleSendToDoctor = async (reportId) => {
    try {
      await api.sendToDoctor(reportId, DEFAULT_DOCTOR_ID);
      await load(patientId);
    } catch (err) {
      setError(err.message || 'Could not send report');
    }
  };

  return (
    <div className="space-y-8">
      <section className="card bg-gradient-to-br from-brand-600 to-brand-800 text-white border-0">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-brand-100 text-xs uppercase tracking-widest font-semibold">
              Patient Panel
            </p>
            <h1 className="text-2xl font-bold mt-1">
              {patient ? `Welcome back, ${patient.name}` : 'Register a new patient'}
            </h1>
            <p className="text-brand-100 text-sm mt-1">
              {patient
                ? `${patient.age} years · ${patient.gender} · ID #${patient.id}`
                : 'Create a profile to unlock vitals, reports and prescriptions.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              value={patientId}
              onChange={(e) => setPatientId(Number(e.target.value) || 1)}
              className="w-20 rounded-xl px-3 py-2 text-sm text-slate-800 outline-none"
              type="number"
              min="1"
              title="Active patient id"
            />
            <button
              onClick={() => load(patientId)}
              className="btn bg-white/15 text-white hover:bg-white/25"
            >
              Load
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm px-4 py-3">
          {error}
        </div>
      )}

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: CalendarPlus, title: 'Book Appointment', desc: 'Find a specialist and reserve a slot.' },
          { icon: FlaskConical, title: 'Book Lab Test', desc: 'Schedule a blood or imaging test.' },
          { icon: Pill, title: 'Buy Medicine', desc: 'Order prescribed medication online.' },
        ].map(({ icon: Icon, title, desc }) => (
          <button
            key={title}
            className="card text-left hover:-translate-y-0.5 hover:shadow-lg transition"
            onClick={() => alert(`${title} — demo action (no backend booking service attached).`)}
          >
            <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-700 grid place-items-center">
              <Icon size={20} />
            </div>
            <p className="font-semibold mt-3 text-slate-900">{title}</p>
            <p className="text-xs text-slate-500 mt-1">{desc}</p>
          </button>
        ))}
      </section>

      <section className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-slate-900">Interactive Vitals</h2>
          <span className="text-xs text-slate-400">Last 7 days</span>
        </div>
        {loading ? (
          <p className="text-sm text-slate-400">Loading vitals…</p>
        ) : (
          <VitalsChart vitals={vitals} />
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="card">
          <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <FileText size={18} /> Lab Reports
          </h2>
          {reports.length === 0 && (
            <p className="text-sm text-slate-400">No lab reports uploaded yet.</p>
          )}
          <ul className="space-y-3">
            {reports.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between gap-3 border border-slate-100 rounded-xl p-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">Report #{r.id}</p>
                  <p className="text-xs text-slate-500">
                    Status: <span className="font-medium">{r.status}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={api.fileUrl(r.pdf_url)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-ghost text-xs"
                  >
                    View PDF
                  </a>
                  <button
                    onClick={() => handleSendToDoctor(r.id)}
                    disabled={r.status !== 'Pending'}
                    className={`btn text-xs ${
                      r.status === 'Pending'
                        ? 'bg-brand-600 text-white hover:bg-brand-700'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Send size={13} /> Send to Doctor
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Download size={18} /> Prescription
          </h2>
          <p className="text-sm text-slate-500 mb-4">
            Download a PDF e-prescription generated from your latest recorded diagnosis.
          </p>
          <a
            href={api.prescriptionUrl(patientId)}
            target="_blank"
            rel="noreferrer"
            className="btn-primary"
          >
            <Download size={16} /> Download prescription PDF
          </a>
        </section>
      </div>

      <section className="card">
        <h2 className="font-bold text-slate-900 mb-1 flex items-center gap-2">
          <UserPlus size={18} /> Register Patient
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          Creates a new record and switches the active patient.
        </p>
        <form onSubmit={handleRegister} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="label">Full name</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              placeholder="Jane Doe"
            />
          </div>
          <div>
            <label className="label">Age</label>
            <input
              className="input"
              type="number"
              min="0"
              max="130"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              required
              placeholder="32"
            />
          </div>
          <div>
            <label className="label">Gender</label>
            <select
              className="input"
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
            >
              <option>Female</option>
              <option>Male</option>
              <option>Other</option>
            </select>
          </div>
          <div className="md:col-span-4">
            <button type="submit" className="btn-primary" disabled={registering}>
              {registering ? 'Registering…' : 'Register patient'}
            </button>
          </div>
        </form>
      </section>

      <ChatWidget patientId={patientId} />
    </div>
  );
}