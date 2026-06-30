const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request(path, options = {}, skipAuth = false) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token && !skipAuth) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { headers, ...options });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Request failed');
  }
  return res.json();
}

export const notesApi = {
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/notes${q ? `?${q}` : ''}`);
  },
  create: (data) => request('/notes', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/notes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  duplicate: (id) => request(`/notes/${id}/duplicate`, { method: 'POST' }),
  togglePin: (id) => request(`/notes/${id}/pin`, { method: 'PATCH' }),
  toggleArchive: (id) => request(`/notes/${id}/archive`, { method: 'PATCH' }),
  share: (id) => request(`/notes/${id}/share`, { method: 'POST' }),
  unshare: (id) => request(`/notes/${id}/share`, { method: 'DELETE' }),
  bulkDelete: (ids) => request('/notes/bulk', { method: 'DELETE', body: JSON.stringify({ ids }) }),
  delete: (id) => request(`/notes/${id}`, { method: 'DELETE' }),
  getStats: () => request('/notes/stats'),
};

export const foldersApi = {
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/folders${q ? `?${q}` : ''}`);
  },
  create: (data) => request('/folders', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/folders/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/folders/${id}`, { method: 'DELETE' })
};

export const semestersApi = {
  getAll: () => request('/semesters'),
  create: (data) => request('/semesters', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/semesters/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/semesters/${id}`, { method: 'DELETE' })
};

export const sharedApi = {
  getNote: (token) => request(`/shared/${token}`, {}, true)
};
