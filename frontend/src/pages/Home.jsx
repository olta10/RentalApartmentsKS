import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { money, TYPE_LABEL } from '../format';
import ApartmentCard from '../components/ApartmentCard';
import { ChatIcon, EuroIcon, SearchIcon, ShieldIcon } from '../components/ui';

export default function Home() {
  const nav = useNavigate();
  const [cities, setCities] = useState([]);
  const [featured, setFeatured] = useState(null);
  const [recent, setRecent] = useState(null);
  const [stats, setStats] = useState(null);
  const [f, setF] = useState({ q: '', city: '', type: '', maxPrice: '' });

  useEffect(() => {
    api('/cities').then((r) => setCities(r.cities)).catch(() => {});
    api('/apartments', { params: { sort: 'popular', limit: 6 } }).then((r) => setFeatured(r.apartments)).catch(() => setFeatured([]));
    api('/apartments', { params: { sort: 'newest', limit: 6 } }).then((r) => setRecent(r.apartments)).catch(() => setRecent([]));
    api('/analytics/public').then(setStats).catch(() => {});
  }, []);

  const submit = (e) => {
    e.preventDefault();
    nav(`/banesat?${new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString()}`);
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <>
      <section className="hero">
        <div className="container">
          <span className="eyebrow"><span aria-hidden="true">●</span> Qira afatgjatë në Kosovë</span>
          <h1>Gjeni shtëpinë tuaj të radhës.</h1>
          <p className="lead">Qindra banesa të verifikuara në Prishtinë, Prizren, Pejë, Gjakovë dhe qytete të tjera — me pronarë të drejtpërdrejtë dhe çmime të qarta në Euro.</p>
          <form className="search-card" onSubmit={submit} role="search">
            <div><label htmlFor="q">Lokacioni ose fjalë kyçe</label><input id="q" className="input" placeholder="p.sh. Dardania, qendër..." value={f.q} onChange={set('q')} /></div>
            <div><label htmlFor="city">Qyteti</label>
              <select id="city" className="input" value={f.city} onChange={set('city')}><option value="">Të gjitha</option>{cities.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}</select></div>
            <div><label htmlFor="type">Lloji</label>
              <select id="type" className="input" value={f.type} onChange={set('type')}><option value="">Të gjitha</option>{Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
            <div><label htmlFor="mp">Çmimi maks. (€)</label><input id="mp" className="input" type="number" min="0" step="50" placeholder="p.sh. 500" value={f.maxPrice} onChange={set('maxPrice')} /></div>
            <button className="btn btn-primary" type="submit"><SearchIcon /> Kërko</button>
          </form>
          {stats && (
            <div className="hero-stats">
              <div><strong>{stats.apartments}</strong><span>banesa aktive</span></div>
              <div><strong>{stats.cities}</strong><span>qytete</span></div>
              <div><strong>{money(stats.avg_price)}</strong><span>çmimi mesatar / muaj</span></div>
            </div>
          )}
        </div>
      </section>

      <div className="container">
        <div className="trust">
          <div><span className="ico"><ShieldIcon /></span><p style={{ margin: 0 }}><strong>Njoftime të moderuara</strong><span>Çdo njoftim kalon aprovimin e administratorit.</span></p></div>
          <div><span className="ico"><ChatIcon /></span><p style={{ margin: 0 }}><strong>Pronarë të drejtpërdrejtë</strong><span>Mesazhe direkte, pa ndërmjetës.</span></p></div>
          <div><span className="ico"><EuroIcon /></span><p style={{ margin: 0 }}><strong>Çmime të qarta në Euro</strong><span>Pa tarifa të fshehura.</span></p></div>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="section-head"><div><span className="kicker">Të zgjedhura</span><h2>Banesat më të shikuara</h2><p className="muted">Zgjedhjet më të kërkuara nga qiramarrësit këtë muaj.</p></div><Link className="btn btn-ghost" to="/banesat?sort=popular">Shiko të gjitha →</Link></div>
          {featured === null ? <div className="grid feature">{[1, 2, 3].map((i) => <div key={i} className="skeleton" />)}</div>
            : featured.length ? <div className="grid feature">{featured.map((a) => <ApartmentCard key={a.id} apt={a} />)}</div>
            : <div className="empty">Nuk ka banesa për momentin.</div>}
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <div className="section-head"><div><span className="kicker">Të porsapostuara</span><h2>Shtuar së fundmi</h2><p className="muted">Njoftimet më të reja — jini të parët që kontaktoni pronarin.</p></div><Link className="btn btn-ghost" to="/banesat">Shfleto të gjitha →</Link></div>
          {recent === null ? <div className="grid feature">{[1, 2, 3].map((i) => <div key={i} className="skeleton" />)}</div>
            : recent.length ? <div className="grid feature">{recent.map((a) => <ApartmentCard key={a.id} apt={a} />)}</div>
            : <div className="empty">Nuk ka njoftime të reja.</div>}
        </div>
      </section>

      <section className="section white">
        <div className="container">
          <div className="section-head"><div><span className="kicker">Lokacionet</span><h2>Eksploro sipas qytetit</h2></div></div>
          <div className="city-grid">
            {cities.filter((c) => c.apartment_count > 0).slice(0, 10).map((c) => (
              <Link key={c.id} className="city-tile" to={`/banesat?city=${encodeURIComponent(c.name)}`}><strong>{c.name}</strong><span className="muted small">{c.apartment_count} banesa</span></Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head"><div><span className="kicker">Procesi</span><h2>Si funksionon</h2></div></div>
          <div className="steps">
            <div className="step"><div className="n">1</div><h3>Kërkoni dhe filtroni</h3><p className="muted">Zgjidhni qytetin, çmimin dhe numrin e dhomave. Ruani të preferuarat.</p></div>
            <div className="step"><div className="n">2</div><h3>Kontaktoni pronarin</h3><p className="muted">Dërgoni mesazh direkt dhe pyesni për çdo detaj përpara se të vendosni.</p></div>
            <div className="step"><div className="n">3</div><h3>Dërgoni kërkesën</h3><p className="muted">Zgjidhni datat dhe dërgoni kërkesën. Pronari e pranon ose e refuzon me një klikim.</p></div>
          </div>
          <div className="cta">
            <div><h2>Keni një banesë për qira?</h2><p>Postoni njoftimin falas dhe arrini mijëra qiramarrës.</p></div>
            <Link className="btn btn-light" to="/regjistrohu?role=owner">Bëhu pronar</Link>
          </div>
        </div>
      </section>
    </>
  );
}
