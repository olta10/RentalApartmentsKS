import i18n, { localeOf } from './i18n';

const currency = (digits) => new Intl.NumberFormat(localeOf(), { style: 'currency', currency: 'EUR', minimumFractionDigits: digits === 0 ? 0 : 2, maximumFractionDigits: digits });

export const money = (n) => (n == null ? '—' : currency(0).format(n));
export const money2 = (n) => (n == null ? '—' : currency(2).format(n));
export const num = (n) => (n == null ? '—' : new Intl.NumberFormat(localeOf()).format(n));

const toDate = (d) => new Date(String(d).replace(' ', 'T'));

export const dateFmt = (d) => (d ? toDate(d).toLocaleDateString(localeOf(), { day: '2-digit', month: 'short', year: 'numeric' }) : '—');
export const dateTimeFmt = (d) => toDate(d).toLocaleString(localeOf(), { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export const monthLabel = (ym) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString(localeOf(), { month: 'short', year: '2-digit', timeZone: 'UTC' });
};

export const typeLabel = (type) => i18n.t(`type.${type}`, { defaultValue: type });
export const statusLabel = (status) => i18n.t(`status.${status}`, { defaultValue: status });
export const roleLabel = (role) => i18n.t(`role.${role}`, { defaultValue: role });
export const cityName = (name) => i18n.t(`cities.${name}`, { defaultValue: name });
export const bedroomsLabel = (n) => (n === 0 ? i18n.t('rooms.studioShort') : i18n.t('rooms.count', { count: n }));
export const TYPES = ['apartment', 'studio', 'penthouse', 'duplex', 'house'];
export const ROLES = ['renter', 'owner', 'admin'];
