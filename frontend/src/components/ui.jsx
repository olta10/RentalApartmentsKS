import { createContext, useCallback, useContext, useState } from 'react';
import { STATUS_LABEL } from '../format';

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [t, setT] = useState(null);
  const show = useCallback((msg, err = false) => { setT({ msg, err }); setTimeout(() => setT(null), 3200); }, []);
  return <ToastCtx.Provider value={show}>{children}{t && <div className={`toast ${t.err ? 'err' : ''}`} role="status">{t.msg}</div>}</ToastCtx.Provider>;
}

export const Spinner = () => <div className="spinner" role="progressbar" aria-label="Duke ngarkuar" />;
export const Chip = ({ status }) => <span className={`chip ${status}`}>{STATUS_LABEL[status] || status}</span>;
export const ErrorBox = ({ error }) => (error ? <div className="alert alert-error" role="alert">{error}</div> : null);

export function Modal({ title, onClose, children }) {
  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="row spread"><h3>{title}</h3><button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Mbyll">✕</button></div>
        {children}
      </div>
    </div>
  );
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  const items = Array.from({ length: pages }, (_, i) => i + 1).filter((p) => p === 1 || p === pages || Math.abs(p - page) <= 1);
  return (
    <nav className="pagination" aria-label="Faqosja">
      <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>‹ Mbrapa</button>
      {items.map((p, i) => (
        <span key={p} className="row" style={{ gap: '.4rem' }}>
          {i > 0 && p - items[i - 1] > 1 && <span className="muted">…</span>}
          <button className={`btn btn-sm ${p === page ? 'btn-dark' : 'btn-ghost'}`} onClick={() => onChange(p)}>{p}</button>
        </span>
      ))}
      <button className="btn btn-ghost btn-sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>Para ›</button>
    </nav>
  );
}

// Horizontal bars: items = [{label, value, text}]
export function BarList({ items, accent }) {
  const max = Math.max(...items.map((i) => i.value), 1);
  if (!items.length) return <p className="muted">Nuk ka të dhëna.</p>;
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
  const max = Math.max(...items.map((i) => i.value), 1);
  if (!items.length) return <p className="muted">Nuk ka të dhëna.</p>;
  return (
    <div className="cols" role="img" aria-label="Grafik me kolona">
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

export const HeartIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1c2733" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z" /></svg>
);
