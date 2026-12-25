import i18n from './i18n';
import { translateDetails, translateMessage } from './apiErrors';

const BASE = import.meta.env.VITE_API_URL || '';
const TOKEN_KEY = 'sre_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function api(path, { method = 'GET', body, form, params } = {}) {
  const qs = params ? '?' + new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString() : '';
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';
  let res;
  try {
    res = await fetch(`${BASE}/api${path}${qs}`, { method, headers, body: form || (body ? JSON.stringify(body) : undefined) });
  } catch {
    throw new ApiError(i18n.t('common.serverUnreachable'), 0);
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = data.details?.length ? translateDetails(data.details) : null;
    throw new ApiError(detail || translateMessage(data.error) || i18n.t('common.genericError'), res.status, data.details);
  }
  return data;
}

const PLACEHOLDER = '/placeholder.svg';

// Image urls are either absolute (https://...) or relative uploads served by the API
export const imgUrl = (u) => (!u ? PLACEHOLDER : u.startsWith('http') ? u : `${BASE}${u}`);

export const onImgError = (e) => {
  const img = e.currentTarget;
  if (!img.src.endsWith(PLACEHOLDER)) img.src = PLACEHOLDER;
};
