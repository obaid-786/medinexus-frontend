const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000';
export const WS_BASE = API_BASE.replace(/^http/, 'ws');

// Demo identities (no auth by design)
export const DEFAULT_PATIENT_ID = 1;
export const DEFAULT_DOCTOR_ID = 1;
export const DEFAULT_LAB_WORKER_ID = 1;

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.detail || detail;
    } catch {
      /* ignore */
    }
    throw new Error(detail);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  apiBase: API_BASE,

  registerPatient: (payload) =>
    request('/api/register-patient', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  getPatient: (id) => request(`/api/patients/${id}`),
  listPatients: () => request('/api/patients'),
  getVitals: (id) => request(`/api/vitals/${id}`),

  listLabReports: () => request('/api/lab-reports'),
  getLabReports: (patientId) => request(`/api/lab-reports/${patientId}`),

  uploadLabReport: (formData) =>
    request('/api/upload-lab-report', { method: 'POST', body: formData }),

  sendToDoctor: (reportId, doctorId) =>
    request('/api/send-to-doctor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ report_id: reportId, doctor_id: doctorId }),
    }),

  listDoctors: () => request('/api/doctors'),
  getDoctorQueue: (doctorId) => request(`/api/doctor/queue/${doctorId}`),
  closeQueue: (doctorId) =>
    request(`/api/doctor/close-queue/${doctorId}`, { method: 'POST' }),
  viewPatient: (doctorId, patientId) =>
    request('/api/doctor/view-patient', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        doctor_id: doctorId,
        patient_id: patientId,
        ip_address: '127.0.0.1',
      }),
    }),
  getAuditLogs: (doctorId) => request(`/api/audit-logs/${doctorId}`),
  getAllAuditLogs: () => request('/api/admin/audit-logs'),
  getHandoffs: () => request('/api/admin/handoffs'),

  prescriptionUrl: (patientId) => `${API_BASE}/api/generate-prescription/${patientId}`,
  fileUrl: (path) => `${API_BASE}${path}`,
};