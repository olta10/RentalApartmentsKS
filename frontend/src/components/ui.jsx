import { createContext, useCallback, useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { statusLabel } from '../format';

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [t, setT] = useState(null);
  const show = useCallback((msg, err = false) => { setT({ msg, err }); setTimeout(() => setT(null), 3200); }, []);
  return <ToastCtx.Provider value={show}>{children}{t && <div className={`toast ${t.err ? 'err' : ''}`} role="status">{t.msg}</div>}</ToastCtx.Provider>;
}

export function Spinner() {
  const { t } = useTranslation();
  return <div className="spinner" role="progressbar" aria-label={t('common.loading')} />;
}
export function Chip({ status }) {
  useTranslation();
  return <span className={`chip ${status}`}>{statusLabel(status)}</span>;
}
export const ErrorBox = ({ error }) => (error ? <div className="alert alert-error" role="alert">{error}</div> : null);

export function Modal({ title, onClose, children }) {
  const { t } = useTranslation();
  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="row spread"><h3>{title}</h3><button className="btn btn-ghost btn-sm" onClick={onClose} aria-label={t('common.close')}>✕</button></div>
        {children}
      </div>
    </div>
  );
}

export function Pagination({ page, pages, onChange }) {
  const { t } = useTranslation();
  if (pages <= 1) return null;
  const items = Array.from({ length: pages }, (_, i) => i + 1).filter((p) => p === 1 || p === pages || Math.abs(p - page) <= 1);
  return (
    <nav className="pagination" aria-label={t('common.pagination')}>
      <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>{t('common.previous')}</button>
      {items.map((p, i) => (
        <span key={p} className="row" style={{ gap: '.4rem' }}>
          {i > 0 && p - items[i - 1] > 1 && <span className="muted">…</span>}
          <button className={`btn btn-sm ${p === page ? 'btn-dark' : 'btn-ghost'}`} onClick={() => onChange(p)}>{p}</button>
        </span>
      ))}
      <button className="btn btn-ghost btn-sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>{t('common.next')}</button>
    </nav>
  );
}

// Horizontal bars: items = [{label, value, text}]
export function BarList({ items, accent }) {
  const { t } = useTranslation();
  const max = Math.max(...items.map((i) => i.value), 1);
  if (!items.length) return <p className="muted">{t('common.noData')}</p>;
  return (
    <div className="bars">
      {items.map((i) => (
        <div key={i.label}>
          <span title={i.label}>{i.label}</span>
          <div className="bar-track"><div className={`bar-fill ${accent ? 'accent' : ''}`} style={{ width: `${(i.value / max) * 100}%` }} /></div>
          <strong className="num" style={{ textAlign: 'right' }}>{i.text ?? i.value}</strong>
        </div>
      ))}
    </div>
  );
}

// Column chart: items = [{label, value, text}]
export function Columns({ items }) {
  const { t } = useTranslation();
  const max = Math.max(...items.map((i) => i.value), 1);
  if (!items.length) return <p className="muted">{t('common.noData')}</p>;
  return (
    <div className="cols" role="img" aria-label={t('common.chart')}>
      {items.map((i) => (
        <div className="col" key={i.label}>
          <span className="v">{i.text ?? i.value}</span>
          <div className="bar" style={{ height: `${(i.value / max) * 100}%` }} />
          <span className="l">{i.label}</span>
        </div>
      ))}
    </div>
  );
}

const Svg = ({ children, size, ...p }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" {...(size ? { style: { width: size, height: size } } : {})} {...p}>{children}</svg>
);
export const HeartIcon = () => <Svg size={20}><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z" /></Svg>;
export const BedIcon = () => <Svg><path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5" /><circle cx="7" cy="11" r="1.6" /></Svg>;
export const BathIcon = () => <Svg><path d="M4 12h16v2a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM6 12V6a2 2 0 0 1 3.5-1.3M7 19l-1 2M17 19l1 2" /></Svg>;
export const AreaIcon = () => <Svg><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></Svg>;
export const PinIcon = () => <Svg><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></Svg>;
export const HomeIcon = () => <Svg><path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10" /></Svg>;
export const SofaIcon = () => <Svg><path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM6 18v2M18 18v2" /></Svg>;
export const PhoneIcon = () => <Svg><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></Svg>;
export const SearchIcon = () => <Svg><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>;
export const MenuIcon = ({ open }) => <Svg size={22}>{open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</Svg>;
export const ShieldIcon = () => <Svg size={22}><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z" /><path d="m9 12 2 2 4-4" /></Svg>;
export const ChatIcon = () => <Svg size={22}><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></Svg>;
export const EuroIcon = () => <Svg size={22}><path d="M18 6.5A7 7 0 1 0 18 17.5M4 10h9M4 14h9" /></Svg>;
export const MapIcon = () => <Svg><path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5zM9 4v13.5M15 6.5V20" /></Svg>;
export const ListIcon = () => <Svg><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01" /></Svg>;
export const ArrowIcon = () => <Svg><path d="M5 12h14M13 6l6 6-6 6" /></Svg>;
export const InstagramIcon = () => <Svg size={20}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></Svg>;
export const MailIcon = () => <Svg size={18}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 7 8.5 6 8.5-6" /></Svg>;
export const FilterIcon = () => <Svg><path d="M4 6h16M7 12h10M10 18h4" /></Svg>;

export function SkylineArt() {
  return (
    <svg className="hero-art" viewBox="0 0 600 320" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
      <defs><pattern id="win" width="24" height="28" patternUnits="userSpaceOnUse"><rect x="7" y="7" width="9" height="13" /></pattern></defs>
      {[[20, 130, 110, 190], [142, 60, 92, 260], [246, 160, 100, 160], [358, 96, 120, 224], [490, 150, 90, 170]].map(([x, y, w, h]) => (
        <g key={x}><rect x={x} y={y} width={w} height={h} /><rect x={x + 6} y={y + 6} width={w - 12} height={h - 12} fill="url(#win)" stroke="none" /></g>
      ))}
      <path d="M0 319h600" />
    </svg>
  );
}
