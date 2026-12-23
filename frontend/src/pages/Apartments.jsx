import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { TYPE_LABEL } from '../format';
import ApartmentCard from '../components/ApartmentCard';
import { FilterIcon, Pagination } from '../components/ui';

const EMPTY = { q: '', city: '', minPrice: '', maxPrice: '', bedrooms: '', type: '', furnished: '', sort: 'newest' };

export default function Apartments() {
  const [sp, setSp] = useSearchParams();
  const [cities, setCities] = useState([]);
  const [draft, setDraft] = useState({ ...EMPTY, ...Object.fromEntries(sp) });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const page = Number(sp.get('page') || 1);

  useEffect(() => { api('/cities').then((r) => setCities(r.cities)).catch(() => {}); }, []);

  useEffect(() => {
    setDraft({ ...EMPTY, ...Object.fromEntries(sp) });
    setData(null); setError('');
    api('/apartments', { params: { ...Object.fromEntries(sp), limit: 9 } }).then(setData).catch((e) => setError(e.message));
  }, [sp]);

  const apply = (e) => { e?.preventDefault(); setShowFilters(false); setSp(new URLSearchParams(Object.entries(draft).filter(([k, v]) => v && !(k === 'sort' && v === 'newest')))); };
  const reset = () => setSp({});
  const goPage = (p) => { const n = new URLSearchParams(sp); n.set('page', p); setSp(n); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const set = (k) => (e) => setDraft({ ...draft, [k]: e.target.value });

  return (
    <div className="container">
      <div className="page-head">
        <h1>Banesa me qira në Kosovë</h1>
        <p className="muted" aria-live="polite">{data ? `${data.pagination.total} rezultate` : 'Duke kërkuar...'}</p>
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
          <div><label htmlFor="fb">Dhoma gjumi (min.)</label><select id="fb" className="input" value={draft.bedrooms} onChange={set('bedrooms')}><option value="">Çfarëdo</option>{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}+</option>)}</select></div>
          <div><label htmlFor="ft">Lloji</label><select id="ft" className="input" value={draft.type} onChange={set('type')}><option value="">Të gjitha</option>{Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <div><label htmlFor="ff">Mobilimi</label><select id="ff" className="input" value={draft.furnished} onChange={set('furnished')}><option value="">Çfarëdo</option><option value="true">I mobiluar</option><option value="false">I pamobiluar</option></select></div>
          <div><label htmlFor="fs">Rendit sipas</label><select id="fs" className="input" value={draft.sort} onChange={set('sort')}><option value="newest">Më të rejat</option><option value="price_asc">Çmimi: ulët → lartë</option><option value="price_desc">Çmimi: lartë → ulët</option><option value="popular">Më të shikuarat</option></select></div>
          <button className="btn btn-dark btn-block" type="submit">Apliko filtrat</button>
          <button className="btn btn-ghost btn-block" type="button" onClick={reset}>Pastro</button>
        </form>

        <section>
          {error && <div className="alert alert-error">{error}</div>}
          {!data && !error && <div className="grid">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton" />)}</div>}
          {data && (data.apartments.length
            ? <><div className="grid">{data.apartments.map((a) => <ApartmentCard key={a.id} apt={a} />)}</div><Pagination page={data.pagination.page} pages={data.pagination.pages} onChange={goPage} /></>
            : <div className="empty"><h3>Nuk u gjet asnjë banesë</h3><p className="muted">Provoni të ndryshoni ose të pastroni filtrat.</p><button className="btn btn-dark" onClick={reset}>Pastro filtrat</button></div>)}
        </section>
      </div>
    </div>
  );
}
