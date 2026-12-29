import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import { cityName, money, TYPES, typeLabel } from '../format';
import ApartmentCard from '../components/ApartmentCard';
import { ArrowIcon, PinIcon, SearchIcon } from '../components/ui';
import { useTitle } from '../useTitle';

const ROOMS = [
  { badge: 'S', min: 0, max: 0 },
  { badge: '1', min: 1, max: 1 },
  { badge: '2', min: 2, max: 2 },
  { badge: '3', min: 3, max: 3 },
  { badge: '4+', min: 4, max: null },
];
const roomLabel = (t, r) => (r.min === 0 ? t('rooms.studioLong') : r.max == null ? t('rooms.bedroomsPlus', { count: r.min }) : t('rooms.bedrooms', { count: r.min }));
const roomsQuery = ({ min, max }) => `bedrooms=${min}${max == null ? '' : `&bedroomsMax=${max}`}`;
const roomsCount = (stats, { min, max }) => stats?.bedrooms.filter((b) => b.bedrooms >= min && (max == null || b.bedrooms <= max)).reduce((s, b) => s + b.count, 0);

const countLabel = (t, n) => (n == null ? '' : t('countApt', { count: n }));

export default function Home() {
  const { t } = useTranslation();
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
  const types = stats ? stats.types.filter((x) => TYPES.includes(x.type)) : [];
  const hasListings = !!stats && stats.apartments > 0;

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <span className="eyebrow">{t('home.eyebrow')}</span>
          <h1>{t('slogan')}</h1>
          <p className="lead">{t('home.lead')}</p>
          <form className="search-card" onSubmit={submit} role="search">
            <div><label htmlFor="q">{t('home.searchLabel')}</label><input id="q" className="input" placeholder={t('home.searchPlaceholder')} value={f.q} onChange={set('q')} /></div>
            <div><label htmlFor="city">{t('home.city')}</label>
              <select id="city" className="input" value={f.city} onChange={set('city')}><option value="">{t('common.all')}</option>{cities.filter((c) => c.apartment_count > 0).map((c) => <option key={c.id} value={c.name}>{cityName(c.name)}</option>)}</select></div>
            <div><label htmlFor="type">{t('home.type')}</label>
              <select id="type" className="input" value={f.type} onChange={set('type')}><option value="">{t('common.all')}</option>{TYPES.map((k) => <option key={k} value={k}>{typeLabel(k)}</option>)}</select></div>
            <div><label htmlFor="mp">{t('home.maxPrice')}</label><input id="mp" className="input" type="number" min="0" step="50" placeholder={t('home.maxPricePlaceholder')} value={f.maxPrice} onChange={set('maxPrice')} /></div>
            <button className="btn btn-primary" type="submit"><SearchIcon /> {t('home.search')}</button>
          </form>
          {hasListings && (
            <div className="hero-stats">
              <div><strong>{stats.apartments}</strong><span>{t('home.statApartments')}</span></div>
              <div><strong>{stats.cities}</strong><span>{t('home.statCities')}</span></div>
              <div><strong>{money(stats.avg_price)}</strong><span>{t('home.statAvg')}</span></div>
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head"><div><span className="kicker">{t('home.featuredKicker')}</span><h2>{t('home.featuredTitle')}</h2><p className="muted">{t('home.featuredText')}</p></div><Link className="btn btn-ghost" to="/banesat">{t('home.seeAll')} <ArrowIcon /></Link></div>
          {featured === null ? <div className="grid feature">{[1, 2, 3].map((i) => <div key={i} className="skeleton" />)}</div>
            : featured.length ? <div className="grid feature">{featured.map((a) => <ApartmentCard key={a.id} apt={a} />)}</div>
            : <div className="empty-home"><h3>{t('home.emptyTitle')}</h3><p>{t('home.emptyText')}</p><Link className="btn btn-primary" to="/regjistrohu?role=owner">{t('home.postApartment')}</Link></div>}
        </div>
      </section>

      {hasListings && (
      <>
      <section className="section alt" aria-labelledby="rooms-h">
        <div className="container">
          <div className="section-head"><div><span className="kicker">{t('home.roomsKicker')}</span><h2 id="rooms-h">{t('home.roomsTitle')}</h2><p className="muted">{t('home.roomsText')}</p></div></div>
          <div className="tile-grid rooms">
            {ROOMS.map((r) => {
              const n = roomsCount(stats, r);
              return (
                <Link key={r.badge} className={`tile ${n === 0 ? 'is-empty' : ''}`} to={`/banesat?${roomsQuery(r)}`}>
                  <span className="tile-badge" aria-hidden="true">{r.badge}</span>
                  <strong>{roomLabel(t, r)}</strong>
                  <span className="muted small">{countLabel(t, n)}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="cities-h">
        <div className="container">
          <div className="section-head"><div><span className="kicker">{t('home.citiesKicker')}</span><h2 id="cities-h">{t('home.citiesTitle')}</h2><p className="muted">{t('home.citiesText')}</p></div></div>
          <div className="tile-grid cities">
            {popularCities.map((c) => (
              <Link key={c.id} className="tile city" to={`/banesat?city=${encodeURIComponent(c.name)}`}>
                <span className="tile-pin" aria-hidden="true"><PinIcon /></span>
                <strong>{cityName(c.name)}</strong>
                <span className="muted small">{c.region} · {countLabel(t, c.apartment_count)}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt" aria-labelledby="types-h">
        <div className="container">
          <div className="section-head"><div><span className="kicker">{t('home.typesKicker')}</span><h2 id="types-h">{t('home.typesTitle')}</h2><p className="muted">{t('home.typesText')}</p></div></div>
          <div className="tile-grid types">
            {types.map((x) => (
              <Link key={x.type} className="tile type" to={`/banesat?type=${x.type}`}>
                <strong>{t(`home.typeInfo.${x.type}.label`)}</strong>
                <span className="muted small">{t(`home.typeInfo.${x.type}.hint`)}</span>
                <span className="tile-count">{countLabel(t, x.count)}</span>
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
            <div><h2>{t('home.ctaTitle')}</h2><p>{t('home.ctaText')}</p></div>
            <div className="row">
              <Link className="btn btn-light" to="/banesat">{t('home.browse')}</Link>
              <Link className="btn btn-outline-light" to="/regjistrohu?role=owner">{t('home.becomeOwner')}</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
