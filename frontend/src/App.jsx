import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AppLayout, RequireRole } from './components/Layout';
import Home from './pages/Home';
import Apartments from './pages/Apartments';
import ApartmentDetail from './pages/ApartmentDetail';
import { Login, Register } from './pages/Auth';
import Favorites from './pages/Favorites';
import Messages from './pages/Messages';
import RenterDashboard from './pages/RenterDashboard';
import OwnerDashboard from './pages/OwnerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { useTitle } from './useTitle';

function NotFound() {
  const { t } = useTranslation();
  useTitle(t('meta.notFoundTitle'));
  return (
    <div className="container center section" style={{ minHeight: '50vh' }}><h1>404</h1><p className="muted">{t('notFound.text')}</p><Link className="btn btn-primary" to="/">{t('notFound.home')}</Link></div>
  );
}

function ScrollTop() { const { pathname } = useLocation(); useEffect(() => { window.scrollTo(0, 0); }, [pathname]); return null; }

export default function App() {
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/banesat" element={<Apartments />} />
          <Route path="/banesat/:id" element={<ApartmentDetail />} />
          <Route path="/kycu" element={<Login />} />
          <Route path="/regjistrohu" element={<Register />} />
          <Route path="/te-preferuarat" element={<RequireRole roles={['renter']}><Favorites /></RequireRole>} />
          <Route path="/mesazhet" element={<RequireRole><Messages /></RequireRole>} />
          <Route path="/paneli" element={<RequireRole roles={['renter']}><RenterDashboard /></RequireRole>} />
          <Route path="/pronari" element={<RequireRole roles={['owner']}><OwnerDashboard /></RequireRole>} />
          <Route path="/admin" element={<RequireRole roles={['admin']}><AdminDashboard /></RequireRole>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
