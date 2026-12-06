import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth, homeFor } from '../auth';
import { api } from '../api';
import { Spinner } from './ui';

export function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const loc = useLocation();
  useEffect(() => { setOpen(false); }, [loc.pathname]);
  useEffect(() => {
    if (!user) { setUnread(0); return; }
    api('/messages/unread-count').then((r) => setUnread(r.unread)).catch(() => {});
  }, [user, loc.pathname]);

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="logo" aria-label="Qira.ks - Ballina">
          <span className="logo-mark"><svg width="20" height="20" viewBox="0 0 64 64"><path d="M8 32 32 10l24 22v24H40V38H24v18H8z" fill="#f2b45c" /></svg></span>
          <span>Qira<b>.ks</b></span>
        </Link>
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menyja" aria-expanded={open}>☰</button>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/banesat" className="link">Banesat</NavLink>
          {user?.role === 'renter' && <NavLink to="/te-preferuarat" className="link">Të preferuarat</NavLink>}
          {user && <NavLink to="/mesazhet" className="link">Mesazhet{unread > 0 && <span className="badge-dot">{unread}</span>}</NavLink>}
          {user ? (
            <>
              <NavLink to={homeFor(user.role)} className="link">{user.role === 'admin' ? 'Paneli i adminit' : user.role === 'owner' ? 'Paneli im' : 'Rezervimet'}</NavLink>
              <button className="btn btn-ghost btn-sm" onClick={logout}>Dil ({user.fullName.split(' ')[0]})</button>
            </>
          ) : (
            <>
              <NavLink to="/kycu" className="link">Kyçu</NavLink>
              <Link to="/regjistrohu" className="btn btn-dark btn-sm">Regjistrohu</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div><div className="logo" style={{ color: '#fff' }}><span>Qira<b>.ks</b></span></div><p>Platforma për qiranë e banesave në Kosovë — Prishtinë, Prizren, Pejë, Gjakovë, Ferizaj, Mitrovicë dhe më shumë.</p></div>
        <div><h4>Platforma</h4><ul><li><Link to="/banesat">Të gjitha banesat</Link></li><li><Link to="/regjistrohu">Posto banesën tënde</Link></li><li><Link to="/kycu">Kyçu</Link></li></ul></div>
        <div><h4>Qytetet</h4><ul>{['Prishtina', 'Prizren', 'Peja', 'Gjakova'].map((c) => <li key={c}><Link to={`/banesat?city=${c}`}>{c}</Link></li>)}</ul></div>
      </div>
      <div className="container small" style={{ marginTop: '2rem', borderTop: '1px solid rgba(255,255,255,.12)', paddingTop: '1rem' }}>© {new Date().getFullYear()} Qira.ks. Çmimet janë në Euro (€) në muaj.</div>
    </footer>
  );
}

export function AppLayout() {
  return (<><Navbar /><main><Outlet /></main><Footer /></>);
}

// Route guard by role
export function RequireRole({ roles, children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/kycu" state={{ from: loc.pathname }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return children;
}
