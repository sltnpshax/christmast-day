export const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'
).replace(/\/$/, '');

const TOKEN_KEY = 'web_natal_family_token';
const ROLE_KEY = 'web_natal_family_role';
export const AUTH_CHANGE_EVENT = 'web-natal:auth-change';

export function getToken() {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getRole() {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(ROLE_KEY);
}

export function saveSession(token, role = 'family') {
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(ROLE_KEY, role);
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function clearSession() {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(ROLE_KEY);
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const hasBody = options.body !== undefined && options.body !== null;

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (res.status === 401) {
    clearSession();
    throw new Error('Sesi berakhir, silakan masukkan PIN keluarga lagi.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Permintaan ke server gagal.');
  }
  return data;
}

export async function verifyFamilyPin(pin) {
  const res = await fetch(`${API_BASE}/api/auth/verify-pin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'PIN tidak valid.');
  }

  saveSession(data.token, data.role);
  return data;
}

export function getSseUrl() {
  const token = getToken();
  return `${API_BASE}/api/events?token=${encodeURIComponent(token || '')}`;
}