import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth, homeFor } from '../auth';
import { api } from '../api';
import { MenuIcon, Spinner } from './ui';

export function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const loc = useLocation();
  useEffect(() => { setOpen(false); }, [loc.pathname]);
  useEffect(() => {
    // Lock page scroll while the mobile menu is open (the menu is a full-screen sheet below 900px)
    document.body.style.overflow = open && window.innerWidth < 900 ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [open]);
  useEffect(() => {
    if (!user) { setUnread(0); return; }
    api('/messages/unread-count').then((r) => setUnread(r.unread)).catch(() => {});
  }, [user, loc.pathname]);

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="logo" aria-label="Qira.ks - Ballina">
          <span className="logo-mark"><svg width="20" height="20" viewBox="0 0 64 64" aria-hidden="true"><path d="M8 32 32 10l24 22v24H40V38H24v18H8z" fill="#d3e0d2" /></svg></span>
          <span>Qira<b>.ks</b></span>
        </Link>
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menyja" aria-expanded={open} aria-controls="main-nav"><MenuIcon open={open} /></button>
        <nav id="main-nav" className={`nav-links ${open ? 'open' : ''}`} aria-label="Navigimi kryesor">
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
              <Link to="/regjistrohu" className="btn btn-primary btn-sm">Regjistrohu</Link>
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
        <div>
          <Link to="/" className="logo" aria-label="Qira.ks - Ballina"><span className="logo-mark"><svg width="20" height="20" viewBox="0 0 64 64" aria-hidden="true"><path d="M8 32 32 10l24 22v24H40V38H24v18H8z" fill="#d3e0d2" /></svg></span><span>Qira<b>.ks</b></span></Link>
          <p style={{ maxWidth: '38ch' }}>Platforma për qiranë e banesave në Kosovë — Prishtinë, Prizren, Pejë, Gjakovë, Ferizaj, Mitrovicë dhe më shumë.</p>
        </div>
        <div><h4>Platforma</h4><ul><li><Link to="/banesat">Të gjitha banesat</Link></li><li><Link to="/regjistrohu?role=owner">Posto banesën tënde</Link></li><li><Link to="/kycu">Kyçu</Link></li><li><Link to="/regjistrohu">Krijo llogari</Link></li></ul></div>
        <div><h4>Qytetet</h4><ul>{['Prishtina', 'Prizren', 'Peja', 'Gjakova'].map((c) => <li key={c}><Link to={`/banesat?city=${c}`}>{c}</Link></li>)}</ul></div>
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} Qira.ks. Të gjitha të drejtat e rezervuara.</span><span>Çmimet janë në Euro (€) në muaj.</span></div>
    </footer>
  );
}

// Below 640px tables render as stacked cards (see styles.css). Each cell needs its column title as a
// data-label; derive it from the <th> so pages keep plain <table> markup. Re-runs when the page changes.
function useTableLabels(ref) {
  useEffect(() => {
    const root = ref.current; if (!root) return undefined;
    const label = () => root.querySelectorAll('table').forEach((t) => {
      const heads = [...t.querySelectorAll('thead th')].map((th) => th.textContent.trim());
      t.querySelectorAll('tbody tr').forEach((tr) => [...tr.children].forEach((td, i) => {
        if (td.getAttribute('data-label') !== (heads[i] ?? '')) td.setAttribute('data-label', heads[i] ?? '');
      }));
    });
    label();
    const mo = new MutationObserver(label);
    mo.observe(root, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [ref]);
}

export function AppLayout() {
  const main = useRef(null);
  useTableLabels(main);
  return (<><Navbar /><main ref={main}><Outlet /></main><Footer /></>);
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
