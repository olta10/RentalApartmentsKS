import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth, homeFor } from '../auth';
import { ErrorBox, SkylineArt } from '../components/ui';
import { useTitle } from '../useTitle';

function Shell({ title, subtitle, children }) {
  const { t } = useTranslation();
  return (
    <div className="auth-wrap">
      <div className="auth-art"><SkylineArt /><h2>{t('auth.artTitle')}</h2></div>
      <div className="auth-form"><div className="fade-in"><h1 style={{ fontSize: 'clamp(1.8rem, 1.3rem + 1.6vw, 2.3rem)' }}>{title}</h1><p className="muted">{subtitle}</p>{children}</div></div>
    </div>
  );
}

export function Login() {
  const { t } = useTranslation();
  useTitle(t('meta.loginTitle'));
  const { user, login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={loc.state?.from || homeFor(user.role)} replace />;

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { const u = await login(f.email, f.password); nav(loc.state?.from || homeFor(u.role), { replace: true }); } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  const demo = (email) => setF({ email, password: 'Password123!' });

  return (
    <Shell title={t('auth.loginHeading')} subtitle={t('auth.loginSub')}>
      <form className="stack" onSubmit={submit}>
        <div><label htmlFor="email">{t('auth.email')}</label><input id="email" className="input" type="email" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div><label htmlFor="pw">{t('auth.password')}</label><input id="pw" className="input" type="password" required autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
        <ErrorBox error={err} />
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? t('auth.loggingIn') : t('auth.login')}</button>
        <p className="center muted">{t('auth.noAccount')} <Link to="/regjistrohu" className="link-accent">{t('auth.register')}</Link></p>
        <div className="demo-box"><strong>{t('auth.demoAccounts')}</strong> ({t('auth.demoPassword')} <code>Password123!</code>)<br />
          <button type="button" onClick={() => demo('blerta.morina@example.com')}>{t('auth.demoRenter')}</button> · <button type="button" onClick={() => demo('arben.krasniqi@example.com')}>{t('auth.demoOwner')}</button> · <button type="button" onClick={() => demo('admin@rental-ks.example')}>{t('auth.demoAdmin')}</button></div>
      </form>
    </Shell>
  );
}

export function Register() {
  const { t } = useTranslation();
  useTitle(t('meta.registerTitle'));
  const { user, register } = useAuth();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const [f, setF] = useState({ fullName: '', email: '', phone: '', password: '', role: sp.get('role') === 'owner' ? 'owner' : 'renter' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={homeFor(user.role)} replace />;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { const u = await register({ ...f, phone: f.phone || undefined }); nav(homeFor(u.role), { replace: true }); } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };

  return (
    <Shell title={t('auth.registerHeading')} subtitle={t('auth.registerSub')}>
      <form className="stack" onSubmit={submit}>
        <div className="role-pick" role="radiogroup" aria-label={t('auth.accountType')}>
          <label><input type="radio" name="role" value="renter" checked={f.role === 'renter'} onChange={set('role')} />{t('auth.roleRenter')}</label>
          <label><input type="radio" name="role" value="owner" checked={f.role === 'owner'} onChange={set('role')} />{t('auth.roleOwner')}</label>
        </div>
        <div><label htmlFor="fn">{t('auth.fullName')}</label><input id="fn" className="input" required minLength={2} value={f.fullName} onChange={set('fullName')} autoComplete="name" /></div>
        <div><label htmlFor="em">{t('auth.email')}</label><input id="em" className="input" type="email" required value={f.email} onChange={set('email')} autoComplete="email" /></div>
        <div><label htmlFor="ph">{t('auth.phoneOptional')}</label><input id="ph" className="input" type="tel" placeholder="+383 44 123 456" value={f.phone} onChange={set('phone')} autoComplete="tel" /></div>
        <div><label htmlFor="pw2">{t('auth.password')}</label><input id="pw2" className="input" type="password" required minLength={8} value={f.password} onChange={set('password')} autoComplete="new-password" /><span className="small muted">{t('auth.passwordHint')}</span></div>
        <ErrorBox error={err} />
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? t('auth.creating') : t('auth.create')}</button>
        <p className="center muted">{t('auth.haveAccount')} <Link to="/kycu" className="link-accent">{t('auth.login')}</Link></p>
      </form>
    </Shell>
  );
}
