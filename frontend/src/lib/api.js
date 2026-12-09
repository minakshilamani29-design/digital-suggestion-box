const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1').replace(/\/$/, '');
const TOKEN_KEY = 'dsb_token';

export class ApiError extends Error {
  constructor(message, { status, code, details } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY) || window.localStorage.getItem('dsb_admin_token');
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
    window.localStorage.removeItem('dsb_admin_token');
  } catch {
    // Storage can be unavailable in private browsing; the in-memory session still works.
  }
}

export function clearToken() {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem('dsb_admin_token');
  } catch {
    // Ignore storage errors.
  }
}

export async function apiFetch(path, options = {}) {
  const { method = 'GET', body, auth = true, signal, headers: extraHeaders } = options;
  const token = auth ? getToken() : null;

  const headers = {
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extraHeaders,
  };

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  const text = await response.text();
  let payload = null;

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearToken();
      window.dispatchEvent(new Event('dsb:unauthorized'));
    }

    throw new ApiError(payload?.error?.message || `Request failed with status ${response.status}.`, {
      status: response.status,
      code: payload?.error?.code,
      details: payload?.error?.details,
    });
  }

  return payload;
}
