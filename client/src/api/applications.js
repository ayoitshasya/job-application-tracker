// Small wrapper around fetch for the /api/applications endpoints.
const BASE = '/api/applications';

// Send a request and return the JSON. Throws an Error with the server's message on failure.
async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    const details = data.errors ? data.errors.map((e) => e.message).join(', ') : '';
    throw new Error(details || data.message || 'Request failed');
  }
  return data;
}

// filters: { status, search }
export function getApplications({ status = '', search = '' } = {}) {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (search) params.set('search', search);
  return request(`${BASE}?${params.toString()}`);
}

export const createApplication = (data) =>
  request(BASE, { method: 'POST', body: JSON.stringify(data) });

export const updateApplication = (id, data) =>
  request(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteApplication = (id) => request(`${BASE}/${id}`, { method: 'DELETE' });
