import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, Navigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth, homeFor } from '../auth';
import { api } from '../api';
import { LANGUAGES } from '../i18n';
import { HeartIcon, InstagramIcon, MailIcon, MenuIcon, PhoneIcon, Spinner } from './ui';
import LanguageSwitcher from './LanguageSwitcher';

export function Navbar() {
  const { t } = useTranslation();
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
        <nav id="main-nav" className={`nav-links ${open ? 'open' : ''}`} aria-label={t('nav.main')}>
          <NavLink to="/banesat" className="link">{t('nav.apartments')}</NavLink>
          {(!user || user.role === 'renter') && (
            <NavLink to="/te-preferuarat" className="link fav-link" aria-label={user ? t('nav.favoritesCount', { count: favorites.size }) : t('nav.favorites')}>
              <span className="row" style={{ gap: '.45rem', flexWrap: 'nowrap' }}><HeartIcon /> {t('nav.favorites')}</span>
              {user && favorites.size > 0 && <span className="badge-dot" aria-hidden="true">{favorites.size}</span>}
            </NavLink>
          )}
          {user && <NavLink to="/mesazhet" className="link">{t('nav.messages')}{unread > 0 && <span className="badge-dot">{unread}</span>}</NavLink>}
          {user ? (
            <>
              <NavLink to={homeFor(user.role)} className="link">{user.role === 'admin' ? t('nav.adminPanel') : user.role === 'owner' ? t('nav.ownerPanel') : t('nav.reservations')}</NavLink>
              <button className="btn btn-ghost btn-sm" onClick={logout}>{t('nav.logout', { name: user.fullName.split(' ')[0] })}</button>
            </>
          ) : (
            <>
              <NavLink to="/kycu" className="link">{t('nav.login')}</NavLink>
              <Link to="/regjistrohu" className="btn btn-primary btn-sm">{t('nav.register')}</Link>
            </>
          )}
        </nav>
        <div className="nav-tools">
          <LanguageSwitcher />
          <button className="burger" onClick={() => setOpen(!open)} aria-label={t('nav.menu')} aria-expanded={open} aria-controls="main-nav"><MenuIcon open={open} /></button>
        </div>
      </div>
    </header>
  );
}

export function Logo({ light = false }) {
  const { t } = useTranslation();
  return (
    <Link to="/" className={`logo ${light ? 'logo-light' : ''}`} aria-label={t('nav.home')}>
      <span className="logo-mark"><svg width="20" height="20" viewBox="0 0 64 64" aria-hidden="true"><path d="M8 32 32 10l24 22v24H40V38H24v18H8z" fill="currentColor" /></svg></span>
      <span className="logo-text"><b>SYSTEM</b><span>REAL ESTATE</span></span>
    </Link>
  );
}

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <section aria-label="SYSTEM REAL ESTATE">
          <Logo light />
          <p className="footer-slogan">{t('slogan')}</p>
        </section>
        <section className="footer-about" aria-labelledby="footer-about-title">
          <h3 id="footer-about-title" className="footer-title">{t('footer.aboutTitle')}</h3>
          <p>{t('footer.aboutText')}</p>
        </section>
        <section aria-labelledby="footer-contact-title">
          <h3 id="footer-contact-title" className="footer-title">{t('footer.contact')}</h3>
          <ul className="footer-list">
            <li><a href="mailto:system.realestate10@gmail.com"><MailIcon /> system.realestate10@gmail.com</a></li>
            <li><a href="tel:+38344673304"><PhoneIcon /> 044 673 304</a></li>
          </ul>
        </section>
        <section aria-labelledby="footer-instagram-title">
          <h3 id="footer-instagram-title" className="footer-title">{t('footer.instagram')}</h3>
          <a className="footer-instagram" href="https://www.instagram.com/system.realestate/" target="_blank" rel="noopener noreferrer"><span className="footer-social"><InstagramIcon /></span> @system.realestate</a>
        </section>
      </div>
      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} SYSTEM REAL ESTATE. {t('footer.rights')}</p>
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

function AlternateLinks() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    const params = new URLSearchParams(search);
    params.delete('lang');
    const rest = params.toString();
    const url = (code) => `${window.location.origin}${pathname}?${rest ? `${rest}&` : ''}lang=${code}`;
    const head = document.head;
    head.querySelectorAll('link[data-alt]').forEach((n) => n.remove());
    const add = (hreflang, href) => {
      const link = document.createElement('link');
      link.rel = 'alternate'; link.hreflang = hreflang; link.href = href; link.dataset.alt = '1';
      head.appendChild(link);
    };
    LANGUAGES.forEach((l) => add(l.code, url(l.code)));
    add('x-default', url('sq'));
    return () => head.querySelectorAll('link[data-alt]').forEach((n) => n.remove());
  }, [pathname, search]);
  return null;
}

export function AppLayout() {
  const main = useRef(null);
  const { i18n } = useTranslation();
  useTableLabels(main);
  return (<><AlternateLinks /><Navbar /><main ref={main} data-lang={i18n.language}><Outlet /></main><Footer /></>);
}

export function RequireRole({ roles, children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/kycu" state={{ from: loc.pathname }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return children;
}
