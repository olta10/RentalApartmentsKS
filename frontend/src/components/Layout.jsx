import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth, homeFor } from '../auth';
import { api } from '../api';
import { SLOGAN } from '../useTitle';
import { HeartIcon, InstagramIcon, MailIcon, MenuIcon, PhoneIcon, Spinner } from './ui';

export function Navbar() {
  const { user, logout, favorites } = useAuth();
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
        <Logo />
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menyja" aria-expanded={open} aria-controls="main-nav"><MenuIcon open={open} /></button>
        <nav id="main-nav" className={`nav-links ${open ? 'open' : ''}`} aria-label="Navigimi kryesor">
          <NavLink to="/banesat" className="link">Banesat</NavLink>
          {(!user || user.role === 'renter') && (
            <NavLink to="/te-preferuarat" className="link fav-link" aria-label={user ? `Të preferuarat (${favorites.size})` : 'Të preferuarat'}>
              <span className="row" style={{ gap: '.45rem', flexWrap: 'nowrap' }}><HeartIcon /> Të preferuarat</span>
              {user && favorites.size > 0 && <span className="badge-dot" aria-hidden="true">{favorites.size}</span>}
            </NavLink>
          )}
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

export function Logo({ light = false }) {
  return (
    <Link to="/" className={`logo ${light ? 'logo-light' : ''}`} aria-label="SYSTEM REAL ESTATE - Ballina">
      <span className="logo-mark"><svg width="20" height="20" viewBox="0 0 64 64" aria-hidden="true"><path d="M8 32 32 10l24 22v24H40V38H24v18H8z" fill="currentColor" /></svg></span>
      <span className="logo-text"><b>SYSTEM</b><span>REAL ESTATE</span></span>
    </Link>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <section aria-label="SYSTEM REAL ESTATE">
          <Logo light />
          <p className="footer-slogan">{SLOGAN}</p>
        </section>
        <section className="footer-about" aria-labelledby="footer-about-title">
          <h3 id="footer-about-title" className="footer-title">Rreth nesh</h3>
          <p>Në SYSTEM REAL ESTATE, çdo pronë përfaqëson më shumë se një hapësirë – ajo është një mundësi, një investim dhe një vizion për të ardhmen. Përmes një qasjeje profesionale dhe shërbimit të dedikuar, synojmë të krijojmë standarde të qëndrueshme në tregun imobiliar.</p>
        </section>
        <section aria-labelledby="footer-contact-title">
          <h3 id="footer-contact-title" className="footer-title">Kontakt</h3>
          <ul className="footer-list">
            <li><a href="mailto:system.realestate10@gmail.com"><MailIcon /> system.realestate10@gmail.com</a></li>
            <li><a href="tel:+38344673304"><PhoneIcon /> 044 673 304</a></li>
          </ul>
        </section>
        <section aria-labelledby="footer-instagram-title">
          <h3 id="footer-instagram-title" className="footer-title">Instagram</h3>
          <a className="footer-instagram" href="https://www.instagram.com/system.realestate/" target="_blank" rel="noopener noreferrer"><span className="footer-social"><InstagramIcon /></span> @system.realestate</a>
        </section>
      </div>
      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} SYSTEM REAL ESTATE. Të gjitha të drejtat e rezervuara.</p>
      </div>
    </footer>
  );
}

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

export function RequireRole({ roles, children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/kycu" state={{ from: loc.pathname }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return children;
}
