import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth, homeFor } from '../auth';
import { ErrorBox, SkylineArt } from '../components/ui';
import { useTitle } from '../useTitle';

function Shell({ title, subtitle, children }) {
  return (
    <div className="auth-wrap">
      <div className="auth-art"><SkylineArt /><h2>Shtëpia juaj e radhës fillon këtu.</h2></div>
      <div className="auth-form"><div className="fade-in"><h1 style={{ fontSize: 'clamp(1.8rem, 1.3rem + 1.6vw, 2.3rem)' }}>{title}</h1><p className="muted">{subtitle}</p>{children}</div></div>
    </div>
  );
}

export function Login() {
  useTitle('Kyçu');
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
    <Shell title="Mirë se u ktheve" subtitle="Kyçu për të menaxhuar rezervimet dhe njoftimet.">
      <form className="stack" onSubmit={submit}>
        <div><label htmlFor="email">Email</label><input id="email" className="input" type="email" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div><label htmlFor="pw">Fjalëkalimi</label><input id="pw" className="input" type="password" required autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
        <ErrorBox error={err} />
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Duke u kyçur...' : 'Kyçu'}</button>
        <p className="center muted">Nuk keni llogari? <Link to="/regjistrohu" className="link-accent">Regjistrohu</Link></p>
        <div className="demo-box"><strong>Llogari demo</strong> (fjalëkalimi: <code>Password123!</code>)<br />
          <button type="button" onClick={() => demo('blerta.morina@example.com')}>Qiramarrës</button> · <button type="button" onClick={() => demo('arben.krasniqi@example.com')}>Pronar</button> · <button type="button" onClick={() => demo('admin@rental-ks.example')}>Administrator</button></div>
      </form>
    </Shell>
  );
}

export function Register() {
  useTitle('Krijo llogari');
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
    <Shell title="Krijo llogari" subtitle="Falas dhe vetëm një minutë.">
      <form className="stack" onSubmit={submit}>
        <div className="role-pick" role="radiogroup" aria-label="Lloji i llogarisë">
          <label><input type="radio" name="role" value="renter" checked={f.role === 'renter'} onChange={set('role')} />Kërkoj banesë</label>
          <label><input type="radio" name="role" value="owner" checked={f.role === 'owner'} onChange={set('role')} />Jam pronar</label>
        </div>
        <div><label htmlFor="fn">Emri i plotë</label><input id="fn" className="input" required minLength={2} value={f.fullName} onChange={set('fullName')} autoComplete="name" /></div>
        <div><label htmlFor="em">Email</label><input id="em" className="input" type="email" required value={f.email} onChange={set('email')} autoComplete="email" /></div>
        <div><label htmlFor="ph">Telefoni (opsionale)</label><input id="ph" className="input" type="tel" placeholder="+383 44 123 456" value={f.phone} onChange={set('phone')} autoComplete="tel" /></div>
        <div><label htmlFor="pw2">Fjalëkalimi</label><input id="pw2" className="input" type="password" required minLength={8} value={f.password} onChange={set('password')} autoComplete="new-password" /><span className="small muted">Të paktën 8 karaktere, me shkronja dhe numra.</span></div>
        <ErrorBox error={err} />
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Duke krijuar...' : 'Krijo llogarinë'}</button>
        <p className="center muted">Keni llogari? <Link to="/kycu" className="link-accent">Kyçu</Link></p>
      </form>
    </Shell>
  );
}
