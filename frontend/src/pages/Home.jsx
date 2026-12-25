import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { money, TYPE_LABEL } from '../format';
import ApartmentCard from '../components/ApartmentCard';
import { ArrowIcon, PinIcon, SearchIcon } from '../components/ui';
import { SLOGAN, useTitle } from '../useTitle';

const ROOMS = [
  { label: 'Studio / Garsoniere', badge: 'S', min: 0, max: 0 },
  { label: '1 dhomë gjumi', badge: '1', min: 1, max: 1 },
  { label: '2 dhoma gjumi', badge: '2', min: 2, max: 2 },
  { label: '3 dhoma gjumi', badge: '3', min: 3, max: 3 },
  { label: '4+ dhoma gjumi', badge: '4+', min: 4, max: null },
];
const roomsQuery = ({ min, max }) => `bedrooms=${min}${max == null ? '' : `&bedroomsMax=${max}`}`;
const roomsCount = (stats, { min, max }) => stats?.bedrooms.filter((b) => b.bedrooms >= min && (max == null || b.bedrooms <= max)).reduce((s, b) => s + b.count, 0);

const TYPE_INFO = {
  apartment: { label: 'Apartamente', hint: 'Banesa në pallate me një ose më shumë dhoma' },
  studio: { label: 'Studio / Garsoniere', hint: 'Hapësirë e vetme, ideale për një person ose çift' },
  duplex: { label: 'Dupleks', hint: 'Banesa që shtrihen në dy kate' },
  penthouse: { label: 'Penthouse', hint: 'Banesa në katet e fundit të pallatit' },
  house: { label: 'Shtëpi', hint: 'Shtëpi të veçanta me hapësirë të vet' },
};

const countLabel = (n) => (n == null ? '' : n === 0 ? 'Asnjë njoftim tani' : `${n} ${n === 1 ? 'banesë' : 'banesa'}`);

export default function Home() {
  useTitle();
  const nav = useNavigate();
  const [cities, setCities] = useState([]);
  const [featured, setFeatured] = useState(null);
  const [stats, setStats] = useState(null);
  const [f, setF] = useState({ q: '', city: '', type: '', maxPrice: '' });

  useEffect(() => {
    api('/cities').then((r) => setCities(r.cities)).catch(() => {});
    api('/apartments', { params: { sort: 'popular', limit: 6 } }).then((r) => setFeatured(r.apartments)).catch(() => setFeatured([]));
    api('/analytics/public').then(setStats).catch(() => {});
  }, []);

  const submit = (e) => {
    e.preventDefault();
    nav(`/banesat?${new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString()}`);
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const popularCities = cities.filter((c) => c.apartment_count > 0).slice(0, 6);
  const types = stats ? stats.types.filter((t) => TYPE_INFO[t.type]) : [];
  const hasListings = !!stats && stats.apartments > 0;

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <span className="eyebrow">Prona me qira në Kosovë</span>
          <h1>{SLOGAN}</h1>
          <p className="lead">SYSTEM REAL ESTATE ju ndihmon të gjeni prona me qira në të gjithë Kosovën.</p>
          <form className="search-card" onSubmit={submit} role="search">
            <div><label htmlFor="q">Lokacioni ose fjalë kyçe</label><input id="q" className="input" placeholder="p.sh. Dardania, qendër..." value={f.q} onChange={set('q')} /></div>
            <div><label htmlFor="city">Qyteti</label>
              <select id="city" className="input" value={f.city} onChange={set('city')}><option value="">Të gjitha</option>{cities.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}</select></div>
            <div><label htmlFor="type">Lloji</label>
              <select id="type" className="input" value={f.type} onChange={set('type')}><option value="">Të gjitha</option>{Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
            <div><label htmlFor="mp">Çmimi maks. (€)</label><input id="mp" className="input" type="number" min="0" step="50" placeholder="p.sh. 500" value={f.maxPrice} onChange={set('maxPrice')} /></div>
            <button className="btn btn-primary" type="submit"><SearchIcon /> Kërko</button>
          </form>
          {hasListings && (
            <div className="hero-stats">
              <div><strong>{stats.apartments}</strong><span>banesa aktive</span></div>
              <div><strong>{stats.cities}</strong><span>qytete</span></div>
              <div><strong>{money(stats.avg_price)}</strong><span>çmimi mesatar / muaj</span></div>
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head"><div><span className="kicker">Të disponueshme</span><h2>Banesa të disponueshme</h2><p className="muted">Njoftimet më të shikuara aktualisht.</p></div><Link className="btn btn-ghost" to="/banesat">Shiko të gjitha <ArrowIcon /></Link></div>
          {featured === null ? <div className="grid feature">{[1, 2, 3].map((i) => <div key={i} className="skeleton" />)}</div>
            : featured.length ? <div className="grid feature">{featured.map((a) => <ApartmentCard key={a.id} apt={a} />)}</div>
            : <div className="empty-home"><h3>Aktualisht nuk ka njoftime aktive</h3><p>Njoftimet shfaqen këtu sapo të miratohen dhe të konfirmohet disponueshmëria e tyre.</p><Link className="btn btn-primary" to="/regjistrohu?role=owner">Posto banesën tënde</Link></div>}
        </div>
      </section>

      {hasListings && (
      <>
      <section className="section alt" aria-labelledby="rooms-h">
        <div className="container">
          <div className="section-head"><div><span className="kicker">Sipas dhomave</span><h2 id="rooms-h">Banesa me qira sipas numrit të dhomave</h2><p className="muted">Zgjidhni sa dhoma gjumi ju nevojiten.</p></div></div>
          <div className="tile-grid rooms">
            {ROOMS.map((r) => {
              const n = roomsCount(stats, r);
              return (
                <Link key={r.label} className={`tile ${n === 0 ? 'is-empty' : ''}`} to={`/banesat?${roomsQuery(r)}`}>
                  <span className="tile-badge" aria-hidden="true">{r.badge}</span>
                  <strong>{r.label}</strong>
                  <span className="muted small">{countLabel(n)}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="cities-h">
        <div className="container">
          <div className="section-head"><div><span className="kicker">Qytetet</span><h2 id="cities-h">Kërkimet e popullarizuara për banesa</h2><p className="muted">Qytetet me më shumë njoftime aktive tani.</p></div></div>
          <div className="tile-grid cities">
            {popularCities.map((c) => (
              <Link key={c.id} className="tile city" to={`/banesat?city=${encodeURIComponent(c.name)}`}>
                <span className="tile-pin" aria-hidden="true"><PinIcon /></span>
                <strong>{c.name}</strong>
                <span className="muted small">{c.region} · {countLabel(c.apartment_count)}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt" aria-labelledby="types-h">
        <div className="container">
          <div className="section-head"><div><span className="kicker">Llojet</span><h2 id="types-h">Llojet e tjera të akomodimit</h2><p className="muted">Apartamente, studio dhe garsoniere, dhe llojet e tjera që ka tani në platformë.</p></div></div>
          <div className="tile-grid types">
            {types.map((t) => (
              <Link key={t.type} className="tile type" to={`/banesat?type=${t.type}`}>
                <strong>{TYPE_INFO[t.type].label}</strong>
                <span className="muted small">{TYPE_INFO[t.type].hint}</span>
                <span className="tile-count">{countLabel(t.count)}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      </>
      )}

      <section className="section">
        <div className="container">
          <div className="cta">
            <div><h2>Gati të gjeni pronën tuaj të radhës?</h2><p>Shfletoni njoftimet aktive ose postoni banesën tuaj falas.</p></div>
            <div className="row">
              <Link className="btn btn-light" to="/banesat">Shfleto banesat</Link>
              <Link className="btn btn-outline-light" to="/regjistrohu?role=owner">Bëhu pronar</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
