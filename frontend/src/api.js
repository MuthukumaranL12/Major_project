const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const getAuthHeaders = () => {
  const token = localStorage.getItem('vault_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const parseResponse = async (res) => {
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || 'Request failed');
  }
  return payload;
};

export const api = {
  register: async (body) => {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    return parseResponse(res);
  },

  login: async (body) => {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    return parseResponse(res);
  },

  getProfile: async () => {
    const res = await fetch(`${API_BASE}/api/profile/me`, {
      headers: { ...getAuthHeaders() }
    });
    return parseResponse(res);
  },

  uploadDocument: async (file) => {
    const fd = new FormData();
    fd.append('document', file);

    const res = await fetch(`${API_BASE}/api/documents/upload-document`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
      body: fd
    });
    return parseResponse(res);
  },

  uploadForm: async (file) => {
    const fd = new FormData();
    fd.append('form', file);

    const res = await fetch(`${API_BASE}/api/forms/upload-form`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
      body: fd
    });
    return parseResponse(res);
  },

  getDownloadUrl: (fileName) => `${API_BASE}/downloads/${encodeURIComponent(fileName)}`
};
