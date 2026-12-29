import { lazy, Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import { cityName, TYPES, typeLabel } from '../format';
import ApartmentCard from '../components/ApartmentCard';
import { FilterIcon, ListIcon, MapIcon, Pagination } from '../components/ui';
import { useTitle } from '../useTitle';

const ResultsMap = lazy(() => import('../components/maps').then((m) => ({ default: m.ResultsMap })));

const EMPTY = { q: '', city: '', minPrice: '', maxPrice: '', rooms: '', type: '', furnished: '', sort: 'newest' };
const ROOM_VALUES = ['0', '1', '2', '3', '4+'];
const roomOptionLabel = (t, v) => (v === '0' ? t('rooms.studioLong') : v.endsWith('+') ? t('rooms.bedroomsPlus', { count: v.slice(0, -1) }) : t('rooms.bedrooms', { count: Number(v) }));

const roomsFromParams = (sp) => {
  const min = sp.get('bedrooms'); const max = sp.get('bedroomsMax');
  if (min == null) return '';
  if (max === min) return min;
  return min === '4' && max == null ? '4+' : `${min}+`;
};
const paramsFromRooms = (v) => (!v ? {} : v.endsWith('+') ? { bedrooms: v.slice(0, -1) } : { bedrooms: v, bedroomsMax: v });
const draftFromUrl = (sp) => {
  const { bedrooms, bedroomsMax, page, view, ...rest } = Object.fromEntries(sp);
  return { ...EMPTY, ...rest, rooms: roomsFromParams(sp) };
};
const hasPoint = (a) => a.latitude != null && a.longitude != null;

export default function Apartments() {
  const { t } = useTranslation();
  const [sp, setSp] = useSearchParams();
  const [cities, setCities] = useState([]);
  const [draft, setDraft] = useState(() => draftFromUrl(sp));
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const view = sp.get('view') === 'map' ? 'map' : 'list';
  useTitle(view === 'map' ? t('meta.mapTitle') : t('meta.listingsTitle'));

  useEffect(() => { api('/cities').then((r) => setCities(r.cities)).catch(() => {}); }, []);

  useEffect(() => {
    setDraft(draftFromUrl(sp));
    setData(null); setError('');
    const { view: _view, ...params } = Object.fromEntries(sp);
    api('/apartments', { params: view === 'map' ? { ...params, page: undefined, limit: 48 } : { ...params, limit: 9 } }).then(setData).catch((e) => setError(e.message));
  }, [sp]);

  const apply = (e) => {
    e?.preventDefault(); setShowFilters(false);
    const { rooms, ...rest } = draft;
    const params = { ...rest, ...paramsFromRooms(rooms), ...(view === 'map' && { view: 'map' }) };
    setSp(new URLSearchParams(Object.entries(params).filter(([k, v]) => v && !(k === 'sort' && v === 'newest'))));
  };
  const reset = () => setSp(view === 'map' ? { view: 'map' } : {});
  const switchView = (v) => { const n = new URLSearchParams(sp); n.delete('page'); if (v === 'map') n.set('view', 'map'); else n.delete('view'); setSp(n); };
  const goPage = (p) => { const n = new URLSearchParams(sp); n.set('page', p); setSp(n); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const set = (k) => (e) => setDraft({ ...draft, [k]: e.target.value });

  return (
    <div className="container">
      <div className="page-head">
        <h1>{t('list.title')}</h1>
      </div>
      <div className="listing-layout">
        <button type="button" className="btn btn-ghost filter-toggle" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters} aria-controls="filters"><span className="row" style={{ gap: '.5rem', flexWrap: 'nowrap' }}><FilterIcon /> {t('list.filters')}</span><span aria-hidden="true">{showFilters ? '▴' : '▾'}</span></button>
        <form id="filters" className={`filters ${showFilters ? 'open' : ''}`} onSubmit={apply} aria-label={t('list.filters')}>
          <div><label htmlFor="fq">{t('list.search')}</label><input id="fq" className="input" placeholder={t('list.searchPlaceholder')} value={draft.q} onChange={set('q')} /></div>
          <div><label htmlFor="fc">{t('list.city')}</label><select id="fc" className="input" value={draft.city} onChange={set('city')}><option value="">{t('common.all')}</option>{cities.filter((c) => c.apartment_count > 0 || c.name === draft.city).map((c) => <option key={c.id} value={c.name}>{cityName(c.name)}</option>)}</select></div>
          <div className="pair">
            <div><label htmlFor="fmin">{t('list.minPrice')}</label><input id="fmin" className="input" type="number" min="0" value={draft.minPrice} onChange={set('minPrice')} /></div>
            <div><label htmlFor="fmax">{t('list.maxPrice')}</label><input id="fmax" className="input" type="number" min="0" value={draft.maxPrice} onChange={set('maxPrice')} /></div>
          </div>
          <div><label htmlFor="fb">{t('list.bedrooms')}</label><select id="fb" className="input" value={draft.rooms} onChange={set('rooms')}><option value="">{t('common.any')}</option>{ROOM_VALUES.map((v) => <option key={v} value={v}>{roomOptionLabel(t, v)}</option>)}{draft.rooms && !ROOM_VALUES.includes(draft.rooms) && <option value={draft.rooms}>{t('rooms.bedroomsPlus', { count: draft.rooms.replace('+', '') })}</option>}</select></div>
          <div><label htmlFor="ft">{t('list.type')}</label><select id="ft" className="input" value={draft.type} onChange={set('type')}><option value="">{t('common.all')}</option>{TYPES.map((k) => <option key={k} value={k}>{typeLabel(k)}</option>)}</select></div>
          <div><label htmlFor="ff">{t('list.furnished')}</label><select id="ff" className="input" value={draft.furnished} onChange={set('furnished')}><option value="">{t('common.any')}</option><option value="true">{t('list.furnishedYes')}</option><option value="false">{t('list.furnishedNo')}</option></select></div>
          <div><label htmlFor="fs">{t('list.sortBy')}</label><select id="fs" className="input" value={draft.sort} onChange={set('sort')}><option value="newest">{t('list.sortNewest')}</option><option value="price_asc">{t('list.sortPriceAsc')}</option><option value="price_desc">{t('list.sortPriceDesc')}</option><option value="popular">{t('list.sortPopular')}</option></select></div>
          <button className="btn btn-dark btn-block" type="submit">{t('list.apply')}</button>
          <button className="btn btn-ghost btn-block" type="button" onClick={reset}>{t('list.clear')}</button>
        </form>

        <section>
          <div className="results-bar">
            <span className="muted small" aria-live="polite">{data ? t('list.results', { count: data.pagination.total }) : t('list.searching')}</span>
            <div className="seg" role="group" aria-label={t('list.viewGroup')}>
              <button type="button" className={view === 'list' ? 'on' : ''} aria-pressed={view === 'list'} onClick={() => switchView('list')}><ListIcon /> {t('list.viewList')}</button>
              <button type="button" className={view === 'map' ? 'on' : ''} aria-pressed={view === 'map'} onClick={() => switchView('map')}><MapIcon /> {t('list.viewMap')}</button>
            </div>
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          {!data && !error && <div className="grid">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton" />)}</div>}
          {data && (data.apartments.length
            ? (view === 'map'
              ? <MapResults data={data} cities={cities} />
              : <><div className="grid">{data.apartments.map((a) => <ApartmentCard key={a.id} apt={a} />)}</div><Pagination page={data.pagination.page} pages={data.pagination.pages} onChange={goPage} /></>)
            : <div className="empty"><h3>{t('list.noResults')}</h3><p className="muted">{t('list.noResultsHint')}</p><button className="btn btn-dark" onClick={reset}>{t('list.clearFilters')}</button></div>)}
        </section>
      </div>
    </div>
  );
}

function MapResults({ data, cities }) {
  const { t } = useTranslation();
  const exact = data.apartments.filter(hasPoint).length;
  const approximate = data.apartments.length - exact;
  return (
    <>
      <Suspense fallback={<div className="map map-tall map-loading">{t('common.mapLoading')}</div>}><ResultsMap apartments={data.apartments} cities={cities} /></Suspense>
      <ul className="map-legend">
        <li><span className="pin-price static">€</span> {t('list.mapExact')} <strong>{exact}</strong></li>
        <li><span className="pin-city static">n</span> {t('list.mapApprox')} <strong>{approximate}</strong></li>
      </ul>
      {data.pagination.total > data.apartments.length && <p className="muted small">{t('list.mapShowing', { shown: data.apartments.length, total: data.pagination.total })}</p>}
    </>
  );
}
