import { API_BASE, API_CONFIG_ERROR } from '../../services/apiConfig';
import { prepareImageForUpload } from '../utils/prepareImageForUpload';

// Temporary strategy: bearer JWT kept in sessionStorage (cleared when the tab closes).
// Cross-site HttpOnly cookies (Vercel -> Render) need SameSite=None + CSRF handling, so they are deferred.
const TOKEN_KEY = 'cv_admin_token';

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const setToken = (token) => sessionStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => sessionStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
  if (!API_BASE) throw new ApiError(API_CONFIG_ERROR, 0);
  const headers = { Accept: 'application/json' };
  if (body) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError('Unable to reach the server. Please check your connection and try again.', 0);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(data.message || 'Something went wrong', response.status, data.errors);
  return data;
}

// Multipart upload helper (does not set Content-Type so the browser sets the boundary)
async function upload(path, formData) {
  if (!API_BASE) throw new ApiError(API_CONFIG_ERROR, 0);
  const headers = { Accept: 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { method: 'POST', headers, body: formData });
  } catch {
    throw new ApiError('Unable to reach the server. Please check your connection and try again.', 0);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(data.message || 'Something went wrong', response.status, data.errors);
  return data;
}

function crud(base) {
  return {
    list: (params = {}) => {
      const q = new URLSearchParams(params).toString();
      return request(`${base}${q ? '?' + q : ''}`, { auth: true });
    },
    get: (id) => request(`${base}/${id}`, { auth: true }),
    create: (body) => request(base, { method: 'POST', body, auth: true }),
    update: (id, body) => request(`${base}/${id}`, { method: 'PUT', body, auth: true }),
    remove: (id) => request(`${base}/${id}`, { method: 'DELETE', auth: true }),
  };
}

export const adminApi = {
  login: (email, password) => request('/auth/admin/login', { method: 'POST', body: { email, password } }),
  me: () => request('/auth/admin/me', { auth: true }),
  logout: () => request('/auth/admin/logout', { method: 'POST', auth: true }),
  changePassword: (currentPassword, newPassword) => request('/auth/admin/password', { method: 'PUT', body: { currentPassword, newPassword }, auth: true }),

  // Image upload
  uploadImage: async (file, module) => {
    const preparedFile = await prepareImageForUpload(file);
    const fd = new FormData();
    fd.append('image', preparedFile);
    return upload(`/admin/uploads/images?module=${encodeURIComponent(module)}`, fd);
  },
  uploadWebsiteMedia: async (file, purpose) => {
    const preparedFile = file?.type?.startsWith('image/') ? await prepareImageForUpload(file) : file;
    const fd = new FormData();
    fd.append('media', preparedFile);
    if (purpose) fd.append('purpose', purpose);
    return upload('/admin/uploads/media', fd);
  },
  uploadCbsePdf: (file) => {
    const fd = new FormData();
    fd.append('pdf', file);
    return upload('/admin/uploads/cbse-pdfs', fd);
  },
  uploadAdmissionPdf: (file) => {
    const fd = new FormData();
    fd.append('pdf', file);
    return upload('/admin/uploads/admission-pdfs', fd);
  },
  deleteWebsiteMedia: (urls) => request('/admin/uploads/media', { method: 'DELETE', body: { urls }, auth: true }),

  websiteContent: {
    get: () => request('/admin/website-content', { auth: true }),
    saveDraft: (content) => request('/admin/website-content/draft', { method: 'PUT', body: { content }, auth: true }),
    publish: () => request('/admin/website-content/publish', { method: 'POST', auth: true }),
    deleteCbseDocument: (body) => request('/admin/website-content/cbse-documents', { method: 'DELETE', body, auth: true }),
  },
  activity: () => request('/admin/activity', { auth: true }),

  // Resource endpoints
  staff: crud('/admin/staff'),
  achievements: crud('/admin/achievements'),
  results: crud('/admin/results'),
  campusStories: crud('/admin/campus-stories'),
  events: crud('/admin/events'),
};
