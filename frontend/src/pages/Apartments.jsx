import { lazy, Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { TYPE_LABEL } from '../format';
import ApartmentCard from '../components/ApartmentCard';
import { FilterIcon, ListIcon, MapIcon, Pagination } from '../components/ui';
import { useTitle } from '../useTitle';

const ResultsMap = lazy(() => import('../components/maps').then((m) => ({ default: m.ResultsMap })));

const EMPTY = { q: '', city: '', minPrice: '', maxPrice: '', rooms: '', type: '', furnished: '', sort: 'newest' };
const ROOM_OPTIONS = [['0', 'Studio / Garsoniere'], ['1', '1 dhomë gjumi'], ['2', '2 dhoma gjumi'], ['3', '3 dhoma gjumi'], ['4+', '4+ dhoma gjumi']];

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
  const [sp, setSp] = useSearchParams();
  const [cities, setCities] = useState([]);
  const [draft, setDraft] = useState(() => draftFromUrl(sp));
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const view = sp.get('view') === 'map' ? 'map' : 'list';
  useTitle(view === 'map' ? 'Harta e banesave' : 'Banesa me qira në Kosovë');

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
        <h1>Banesa me qira në Kosovë</h1>
      </div>
      <div className="listing-layout">
        <button type="button" className="btn btn-ghost filter-toggle" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters} aria-controls="filters"><span className="row" style={{ gap: '.5rem', flexWrap: 'nowrap' }}><FilterIcon /> Filtrat</span><span aria-hidden="true">{showFilters ? '▴' : '▾'}</span></button>
        <form id="filters" className={`filters ${showFilters ? 'open' : ''}`} onSubmit={apply} aria-label="Filtrat">
          <div><label htmlFor="fq">Kërko</label><input id="fq" className="input" placeholder="Lagje, rrugë, titull..." value={draft.q} onChange={set('q')} /></div>
          <div><label htmlFor="fc">Qyteti</label><select id="fc" className="input" value={draft.city} onChange={set('city')}><option value="">Të gjitha</option>{cities.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}</select></div>
          <div className="pair">
            <div><label htmlFor="fmin">Çmimi min €</label><input id="fmin" className="input" type="number" min="0" value={draft.minPrice} onChange={set('minPrice')} /></div>
            <div><label htmlFor="fmax">Çmimi max €</label><input id="fmax" className="input" type="number" min="0" value={draft.maxPrice} onChange={set('maxPrice')} /></div>
          </div>
          <div><label htmlFor="fb">Dhomat e gjumit</label><select id="fb" className="input" value={draft.rooms} onChange={set('rooms')}><option value="">Çfarëdo</option>{ROOM_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}{draft.rooms && !ROOM_OPTIONS.some(([v]) => v === draft.rooms) && <option value={draft.rooms}>{draft.rooms.replace('+', '')}+ dhoma gjumi</option>}</select></div>
          <div><label htmlFor="ft">Lloji</label><select id="ft" className="input" value={draft.type} onChange={set('type')}><option value="">Të gjitha</option>{Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <div><label htmlFor="ff">Mobilimi</label><select id="ff" className="input" value={draft.furnished} onChange={set('furnished')}><option value="">Çfarëdo</option><option value="true">I mobiluar</option><option value="false">I pamobiluar</option></select></div>
          <div><label htmlFor="fs">Rendit sipas</label><select id="fs" className="input" value={draft.sort} onChange={set('sort')}><option value="newest">Më të rejat</option><option value="price_asc">Çmimi: ulët → lartë</option><option value="price_desc">Çmimi: lartë → ulët</option><option value="popular">Më të shikuarat</option></select></div>
          <button className="btn btn-dark btn-block" type="submit">Apliko filtrat</button>
          <button className="btn btn-ghost btn-block" type="button" onClick={reset}>Pastro</button>
        </form>

        <section>
          <div className="results-bar">
            <span className="muted small" aria-live="polite">{data ? `${data.pagination.total} rezultate` : 'Duke kërkuar...'}</span>
            <div className="seg" role="group" aria-label="Pamja e rezultateve">
              <button type="button" className={view === 'list' ? 'on' : ''} aria-pressed={view === 'list'} onClick={() => switchView('list')}><ListIcon /> Listë</button>
              <button type="button" className={view === 'map' ? 'on' : ''} aria-pressed={view === 'map'} onClick={() => switchView('map')}><MapIcon /> Hartë</button>
            </div>
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          {!data && !error && <div className="grid">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton" />)}</div>}
          {data && (data.apartments.length
            ? (view === 'map'
              ? <MapResults data={data} cities={cities} />
              : <><div className="grid">{data.apartments.map((a) => <ApartmentCard key={a.id} apt={a} />)}</div><Pagination page={data.pagination.page} pages={data.pagination.pages} onChange={goPage} /></>)
            : <div className="empty"><h3>Nuk u gjet asnjë banesë</h3><p className="muted">Provoni të ndryshoni ose të pastroni filtrat.</p><button className="btn btn-dark" onClick={reset}>Pastro filtrat</button></div>)}
        </section>
      </div>
    </div>
  );
}

function MapResults({ data, cities }) {
  const exact = data.apartments.filter(hasPoint).length;
  const approximate = data.apartments.length - exact;
  return (
    <>
      <Suspense fallback={<div className="map map-tall map-loading">Duke ngarkuar hartën…</div>}><ResultsMap apartments={data.apartments} cities={cities} /></Suspense>
      <ul className="map-legend">
        <li><span className="pin-price static">€</span> Vendndodhje e saktë (dhënë nga pronari): <strong>{exact}</strong></li>
        <li><span className="pin-city static">n</span> Vetëm qyteti i njohur, vendndodhje e përafërt: <strong>{approximate}</strong></li>
      </ul>
      {data.pagination.total > data.apartments.length && <p className="muted small">Harta shfaq {data.apartments.length} nga {data.pagination.total} rezultate. Ngushtoni filtrat për të parë më pak.</p>}
    </>
  );
}
