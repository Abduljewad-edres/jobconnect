/**
 * Central API client for JobConnect
 * Uses VITE_API_URL when deployed independently from the backend,
 * or falls back to /api (Vite dev proxy / same-origin deploy).
 */

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const BASE_URL = rawApiUrl
  ? (rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`)
  : '/api';

const getToken = () => localStorage.getItem('jc-token');

const headers = () => {
  const h = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) h['Authorization'] = `Bearer ${token}`;
  return h;
};

const request = async (method, path, body = null) => {
  const options = { method, headers: headers() };
  if (body) options.body = JSON.stringify(body);

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, options);
  } catch {
    throw new Error('Cannot reach the server. Please make sure the backend service is running.');
  }

  const text = await res.text();
  console.log(`[API] ${method} ${path} → status: ${res.status}, body: "${text}"`);
  if (!text) throw new Error(`Server returned an empty response (status ${res.status}).`);

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Server returned non-JSON response (status ${res.status}).`);
  }

  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
};

// ─── Auth ─────────────────────────────────────────
export const authAPI = {
  register: (body) => request('POST', '/auth/register', body),
  login: (body) => request('POST', '/auth/login', body),
  me: () => request('GET', '/auth/me'),
};

// ─── Jobs ─────────────────────────────────────────
export const jobsAPI = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v && v !== 'All'))
    ).toString();
    return request('GET', `/jobs${qs ? '?' + qs : ''}`);
  },
  getById: (id) => request('GET', `/jobs/${id}`),
  create: (body) => request('POST', '/jobs', body),
  update: (id, body) => request('PUT', `/jobs/${id}`, body),
  delete: (id) => request('DELETE', `/jobs/${id}`),
};

// ─── Companies ─────────────────────────────────────
export const companiesAPI = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v))
    ).toString();
    return request('GET', `/companies${qs ? '?' + qs : ''}`);
  },
  getById: (id) => request('GET', `/companies/${id}`),
  getMine: () => request('GET', '/companies/mine'),
  create: (body) => request('POST', '/companies', body),
  update: (id, body) => request('PUT', `/companies/${id}`, body),
};

// ─── Categories ───────────────────────────────────
export const categoriesAPI = {
  getAll: () => request('GET', '/jobs/categories'),
};

// ─── Applications ─────────────────────────────────
export const applicationsAPI = {
  getMyApplications: () => request('GET', '/applications'),
  apply: (body) => request('POST', '/applications', body),
  updateStatus: (id, status) => request('PUT', `/applications/${id}/status`, { status }),
};

// ─── Notifications ─────────────────────────────────
export const notificationsAPI = {
  getAll: () => request('GET', '/notifications'),
  markRead: (id) => request('PUT', `/notifications/${id}/read`),
  markAllRead: () => request('PUT', '/notifications/read-all'),
};

// ─── Saved Jobs ────────────────────────────────────
export const savedJobsAPI = {
  getAll: () => request('GET', '/saved-jobs'),
  toggle: (jobId) => request('POST', '/saved-jobs', { jobId }),
  remove: (jobId) => request('DELETE', `/saved-jobs/${jobId}`),
};

// ─── Interviews ────────────────────────────────────
export const interviewsAPI = {
  getAll: () => request('GET', '/interviews'),
};

// ─── Admin ─────────────────────────────────────────
export const adminAPI = {
  getStats: () => request('GET', '/admin/stats'),
  getUsers: () => request('GET', '/admin/users'),
  updateUser: (id, body) => request('PUT', `/admin/users/${id}`, body),
  deleteUser: (id) => request('DELETE', `/admin/users/${id}`),
  suspendUser: (id) => request('PUT', `/admin/users/${id}/suspend`),
  activateUser: (id) => request('PUT', `/admin/users/${id}/activate`),
  getApplications: () => request('GET', '/admin/applications'),
  // Employer approvals
  getPendingEmployers: () => request('GET', '/admin/employers/pending'),
  approveEmployer: (id) => request('PUT', `/admin/employers/${id}/approve`),
  rejectEmployer: (id) => request('DELETE', `/admin/employers/${id}/reject`),
  // Job management
  getAllJobs: () => request('GET', '/admin/jobs'),
  deleteJob: (id) => request('DELETE', `/admin/jobs/${id}`),
  updateJob: (id, body) => request('PUT', `/admin/jobs/${id}`, body),
  assignJobToCompany: (jobId, companyId) => request('PUT', `/admin/jobs/${jobId}/assign-company`, { companyId }),
  // Company management
  getAllCompanies: () => request('GET', '/admin/companies'),
  createCompany: (body) => request('POST', '/admin/companies', body),
  updateCompany: (id, body) => request('PUT', `/admin/companies/${id}`, body),
  deleteCompany: (id) => request('DELETE', `/admin/companies/${id}`),
  toggleCompanyApproval: (id) => request('PUT', `/admin/companies/${id}/approve`),
  // Categories
  getCategories: () => request('GET', '/admin/categories'),
  createCategory: (body) => request('POST', '/admin/categories', body),
  updateCategory: (id, body) => request('PUT', `/admin/categories/${id}`, body),
  deleteCategory: (id) => request('DELETE', `/admin/categories/${id}`),
  // Settings
  getSettings: () => request('GET', '/admin/settings'),
  saveSettings: (body) => request('PUT', '/admin/settings', body),
};
