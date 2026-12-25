import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, imgUrl, onImgError } from '../api';
import { dateFmt, money, money2, TYPE_LABEL, bedroomsLabel } from '../format';
import { Chip, ErrorBox, Modal, Spinner, useToast } from '../components/ui';
import { useTitle } from '../useTitle';

const LocationPicker = lazy(() => import('../components/maps').then((m) => ({ default: m.LocationPicker })));

const BLANK = { latitude: null, longitude: null, title: '', description: '', cityId: '', neighborhood: '', address: '', priceMonthly: '', bedrooms: 1, bathrooms: 1, areaM2: '', type: 'apartment', furnished: false, isAvailable: true };

function ListingForm({ apt, cities, onClose, onSaved }) {
  const toast = useToast();
  const editing = !!apt;
  const [f, setF] = useState(apt ? {
    title: apt.title, description: apt.description, cityId: apt.city_id, neighborhood: apt.neighborhood, address: apt.address || '', latitude: apt.latitude ?? null, longitude: apt.longitude ?? null, priceMonthly: apt.price_monthly,
    bedrooms: apt.bedrooms, bathrooms: apt.bathrooms, areaM2: apt.area_m2, type: apt.type, furnished: !!apt.furnished, isAvailable: !!apt.is_available,
  } : BLANK);
  const [images, setImages] = useState(apt?.images || []);
  const [files, setFiles] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [est, setEst] = useState(null);
  const suggest = async () => {
    const city = cities.find((c) => String(c.id) === String(f.cityId));
    if (!city || !f.areaM2) { setEst({ error: 'Zgjidhni qytetin dhe shkruani sipërfaqen për të marrë një sugjerim.' }); return; }
    try {
      const q = new URLSearchParams({ city: city.name, type: f.type, bedrooms: f.bedrooms, areaM2: f.areaM2 });
      setEst(await api(`/analytics/price-estimate?${q}`));
    } catch (x) { setEst({ error: x.message }); }
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const cityRow = cities.find((c) => String(c.id) === String(f.cityId));
  const cityCenter = cityRow?.latitude != null ? [cityRow.latitude, cityRow.longitude] : null;

  const upload = async (id, list) => {
    const fd = new FormData();
    list.forEach((file) => fd.append('images', file));
    return api(`/apartments/${id}/images`, { method: 'POST', form: fd });
  };

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    const body = { ...f, cityId: +f.cityId, priceMonthly: +f.priceMonthly, bedrooms: +f.bedrooms, bathrooms: +f.bathrooms, areaM2: +f.areaM2, address: f.address || null };
    if (!editing) delete body.isAvailable;
    try {
      const r = editing ? await api(`/apartments/${apt.id}`, { method: 'PUT', body }) : await api('/apartments', { method: 'POST', body });
      if (files.length) await upload(r.apartment.id, files);
      toast(editing ? 'Njoftimi u përditësua.' : 'Njoftimi u krijua dhe pret aprovimin e administratorit.');
      onSaved();
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };

  const removeImage = async (imgId) => {
    try { const r = await api(`/apartments/${apt.id}/images/${imgId}`, { method: 'DELETE' }); setImages(r.apartment.images); } catch (x) { setErr(x.message); }
  };

  return (
    <Modal title={editing ? 'Ndrysho njoftimin' : 'Njoftim i ri'} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <div className="form-grid">
          <div className="full"><label htmlFor="t">Titulli</label><input id="t" className="input" required minLength={5} maxLength={160} value={f.title} onChange={set('title')} /></div>
          <div><label htmlFor="c">Qyteti</label><select id="c" className="input" required value={f.cityId} onChange={set('cityId')}><option value="">Zgjidh...</option>{cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div><label htmlFor="n">Lagjja</label><input id="n" className="input" required value={f.neighborhood} onChange={set('neighborhood')} /></div>
          <div className="full"><label htmlFor="a">Adresa</label><input id="a" className="input" value={f.address} onChange={set('address')} /></div>
          <div className="full">
            <span className="label-like">Vendndodhja e saktë në hartë (opsionale)</span>
            <p className="small muted" style={{ margin: '0 0 .5rem' }}>Klikoni në hartë ose tërhiqni pikën për të shënuar ku ndodhet banesa. Pa këtë, vizitorët shohin vetëm qytetin.</p>
            <Suspense fallback={<div className="map map-picker map-loading">Duke ngarkuar hartën…</div>}>
              <LocationPicker value={{ latitude: f.latitude, longitude: f.longitude }} center={cityCenter} onChange={(c) => setF((prev) => ({ ...prev, ...c }))} />
            </Suspense>
            <div className="row" style={{ marginTop: '.5rem' }}>
              {f.latitude != null
                ? <><span className="small muted">Pika e zgjedhur: {f.latitude}, {f.longitude}</span><button type="button" className="btn btn-ghost btn-sm" onClick={() => setF((prev) => ({ ...prev, latitude: null, longitude: null }))}>Hiq vendndodhjen</button></>
                : <span className="small muted">Nuk është zgjedhur asnjë pikë.</span>}
            </div>
          </div>
          <div><label htmlFor="p">Çmimi mujor (€)</label><input id="p" className="input" type="number" min="1" step="1" required value={f.priceMonthly} onChange={set('priceMonthly')} /></div>
          <div className="full">
            <button type="button" className="btn btn-ghost btn-sm" onClick={suggest}>Sugjero çmimin (model ML)</button>
            {est?.error && <p className="small muted">{est.error}</p>}
            {est && !est.error && !est.available && <p className="small muted">Modeli ende nuk është trajnuar (ekzekutoni punën Spark).</p>}
            {est?.available && est.reliable === false && <p className="small muted">Kujdes: {est.reason}</p>}
            {est?.available && est.reliable !== false && <p className="small">Çmimi i sugjeruar: <strong>{est.estimate} €</strong> (diapazoni tipik {est.low}–{est.high} €, modeli u trajnua me {est.trainedOn} njoftime, R² = {Number(est.r2).toFixed(2)}). Është vetëm sugjerim, ju vendosni çmimin.</p>}
          </div>
          <div><label htmlFor="m2">Sipërfaqja (m²)</label><input id="m2" className="input" type="number" min="1" required value={f.areaM2} onChange={set('areaM2')} /></div>
          <div><label htmlFor="b">Dhoma gjumi (0 = studio)</label><input id="b" className="input" type="number" min="0" max="20" required value={f.bedrooms} onChange={set('bedrooms')} /></div>
          <div><label htmlFor="ba">Banjo</label><input id="ba" className="input" type="number" min="0" max="10" required value={f.bathrooms} onChange={set('bathrooms')} /></div>
          <div><label htmlFor="ty">Lloji</label><select id="ty" className="input" value={f.type} onChange={set('type')}>{Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <div className="row" style={{ alignItems: 'center', gap: '1.2rem', minHeight: 'var(--tap)' }}>
            <label style={{ margin: 0 }}><input type="checkbox" checked={f.furnished} onChange={set('furnished')} /> I mobiluar</label>
            {editing && <label style={{ margin: 0 }}><input type="checkbox" checked={f.isAvailable} onChange={set('isAvailable')} /> I disponueshëm</label>}
          </div>
          <div className="full"><label htmlFor="d">Përshkrimi</label><textarea id="d" className="input" required minLength={20} maxLength={5000} value={f.description} onChange={set('description')} /></div>
          <div className="full">
            <label htmlFor="img">Fotografitë (JPG, PNG, WEBP · maks. 5 MB secila)</label>
            {editing && images.length > 0 && <div className="upload-grid" style={{ marginBottom: '.6rem' }}>{images.map((im) => <div className="thumb" key={im.id}><img src={imgUrl(im.url)} alt="" onError={onImgError} /><button type="button" onClick={() => removeImage(im.id)} aria-label="Fshij fotografinë">×</button></div>)}</div>}
            <input id="img" className="input" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => setFiles([...e.target.files])} />
            {files.length > 0 && <p className="small muted">{files.length} fotografi gati për ngarkim.</p>}
          </div>
        </div>
        <ErrorBox error={err} />
        <div className="row" style={{ justifyContent: 'flex-end' }}><button type="button" className="btn btn-ghost" onClick={onClose}>Anulo</button><button className="btn btn-primary" disabled={busy}>{busy ? 'Duke ruajtur...' : 'Ruaj'}</button></div>
      </form>
    </Modal>
  );
}

export default function OwnerDashboard() {
  useTitle('Paneli i pronarit');
  const toast = useToast();
  const [tab, setTab] = useState('listings');
  const [apts, setApts] = useState(null);
  const [reqs, setReqs] = useState(null);
  const [cities, setCities] = useState([]);
  const [form, setForm] = useState(null); // null | 'new' | apartment

  const load = () => {
    api('/apartments/mine').then((r) => setApts(r.apartments)).catch((e) => toast(e.message, true));
    api('/reservations/owner').then((r) => setReqs(r.reservations)).catch((e) => toast(e.message, true));
  };
  useEffect(() => { load(); api('/cities').then((r) => setCities(r.cities)); }, []);

  const edit = async (a) => { const r = await api(`/apartments/${a.id}`); setForm(r.apartment); };
  const remove = async (a) => {
    if (!window.confirm(`Të fshihet njoftimi "${a.title}"? Ky veprim nuk kthehet.`)) return;
    try { await api(`/apartments/${a.id}`, { method: 'DELETE' }); toast('Njoftimi u fshi.'); load(); } catch (e) { toast(e.message, true); }
  };
  const decide = async (id, status) => {
    try { await api(`/reservations/${id}/status`, { method: 'PATCH', body: { status } }); toast(status === 'accepted' ? 'Rezervimi u pranua.' : 'Rezervimi u refuzua.'); load(); } catch (e) { toast(e.message, true); }
  };

  const pending = reqs?.filter((r) => r.status === 'pending').length ?? 0;

  return (
    <div className="container dash">
      <div className="dash-head">
        <div><h1>Paneli i pronarit</h1><p className="muted">Menaxhoni njoftimet dhe kërkesat për rezervim.</p></div>
        <button className="btn btn-primary" onClick={() => setForm('new')}>+ Njoftim i ri</button>
      </div>
      <div className="dash-shell has-side">
      <aside className="dash-side"><span className="side-title">Menaxhimi</span>
      <div className="tabs" role="tablist" aria-orientation="vertical">
        <button role="tab" aria-selected={tab === 'listings'} className={tab === 'listings' ? 'on' : ''} onClick={() => setTab('listings')}>Njoftimet e mia</button>
        <button role="tab" aria-selected={tab === 'requests'} className={tab === 'requests' ? 'on' : ''} onClick={() => setTab('requests')}>Kërkesat për rezervim {pending > 0 && <span className="badge-dot">{pending}</span>}</button>
      </div></aside>
      <div className="dash-main">
      <div className="kpis">
        <div className="kpi"><span>Njoftime</span><strong>{apts?.length ?? '…'}</strong></div>
        <div className="kpi"><span>Të publikuara</span><strong>{apts ? apts.filter((a) => a.status === 'approved').length : '…'}</strong></div>
        <div className="kpi"><span>Në pritje aprovimi</span><strong>{apts ? apts.filter((a) => a.status === 'pending').length : '…'}</strong></div>
        <div className="kpi"><span>Kërkesa të reja</span><strong>{reqs ? pending : '…'}</strong></div>
      </div>

      {tab === 'listings' && (!apts ? <Spinner /> : !apts.length ? (
        <div className="empty"><h3>Ende nuk keni njoftime</h3><p className="muted">Krijoni njoftimin e parë për të arritur qiramarrësit.</p><button className="btn btn-primary" onClick={() => setForm('new')}>Krijo njoftim</button></div>
      ) : (
        <div className="panel table-wrap"><table>
          <thead><tr><th>Njoftimi</th><th className="num">Çmimi</th><th>Statusi</th><th className="num">Shikime</th><th /></tr></thead>
          <tbody>{apts.map((a) => (
            <tr key={a.id}>
              <td><Link className="mini-apt" to={`/banesat/${a.id}`}><img src={imgUrl(a.cover)} alt="" onError={onImgError} /><div><strong>{a.title.slice(0, 55)}</strong><div className="small muted">{a.neighborhood}, {a.city} · {bedroomsLabel(a.bedrooms)} · {a.area_m2} m²</div></div></Link></td>
              <td className="num">{money(a.price_monthly)}</td>
              <td><Chip status={a.status} />{!a.is_available && <span className="chip" style={{ marginLeft: 6 }}>Jo i lirë</span>}</td>
              <td className="num">{a.views}</td>
              <td><div className="row" style={{ flexWrap: 'nowrap' }}><button className="btn btn-ghost btn-sm" onClick={() => edit(a)}>Ndrysho</button><button className="btn btn-danger btn-sm" onClick={() => remove(a)}>Fshij</button></div></td>
            </tr>))}</tbody>
        </table></div>
      ))}

      {tab === 'requests' && (!reqs ? <Spinner /> : !reqs.length ? <div className="empty"><p className="muted">Nuk ka kërkesa për rezervim ende.</p></div> : (
        <div className="panel table-wrap"><table>
          <thead><tr><th>Banesa</th><th>Qiramarrësi</th><th>Datat</th><th className="num">Totali</th><th>Statusi</th><th /></tr></thead>
          <tbody>{reqs.map((r) => (
            <tr key={r.id}>
              <td><div className="mini-apt"><img src={imgUrl(r.cover)} alt="" onError={onImgError} /><strong>{r.apartment_title.slice(0, 40)}</strong></div></td>
              <td><strong>{r.renter_name}</strong><div className="small muted">{r.renter_email}{r.renter_phone ? ` · ${r.renter_phone}` : ''}</div>{r.note && <div className="small" style={{ fontStyle: 'italic' }}>“{r.note}”</div>}</td>
              <td>{dateFmt(r.start_date)} → {dateFmt(r.end_date)}</td>
              <td className="num">{money2(r.total_price)}</td>
              <td><Chip status={r.status} /></td>
              <td>{r.status === 'pending' && <div className="row" style={{ flexWrap: 'nowrap' }}><button className="btn btn-success btn-sm" onClick={() => decide(r.id, 'accepted')}>Prano</button><button className="btn btn-danger btn-sm" onClick={() => decide(r.id, 'rejected')}>Refuzo</button></div>}</td>
            </tr>))}</tbody>
        </table></div>
      ))}

      </div>
      </div>

      {form && <ListingForm apt={form === 'new' ? null : form} cities={cities} onClose={() => setForm(null)} onSaved={() => { setForm(null); load(); }} />}
    </div>
  );
}
