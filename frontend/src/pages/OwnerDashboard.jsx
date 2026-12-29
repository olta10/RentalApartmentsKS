import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api, imgUrl, onImgError } from '../api';
import { translateMessage } from '../apiErrors';
import { bedroomsLabel, cityName, dateFmt, money, money2, TYPES, typeLabel } from '../format';
import { Chip, ErrorBox, Modal, Spinner, useToast } from '../components/ui';
import { useTitle } from '../useTitle';

const LocationPicker = lazy(() => import('../components/maps').then((m) => ({ default: m.LocationPicker })));

const BLANK = { latitude: null, longitude: null, title: '', description: '', cityId: '', neighborhood: '', address: '', priceMonthly: '', bedrooms: 1, bathrooms: 1, areaM2: '', type: 'apartment', furnished: false, isAvailable: true };

function ListingForm({ apt, cities, onClose, onSaved }) {
  const { t } = useTranslation();
  const toast = useToast();
  const editing = !!apt;
  const [f, setF] = useState(apt ? {
    title: apt.title, description: apt.description, cityId: apt.city_id, neighborhood: apt.neighborhood, address: apt.address || '', latitude: apt.latitude ?? null, longitude: apt.longitude ?? null, priceMonthly: apt.price_monthly,
    bedrooms: apt.bedrooms, bathrooms: apt.bathrooms ?? '', areaM2: apt.area_m2, type: apt.type, furnished: !!apt.furnished, isAvailable: !!apt.is_available,
  } : BLANK);
  const [images, setImages] = useState(apt?.images || []);
  const [files, setFiles] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [est, setEst] = useState(null);
  const suggest = async () => {
    const city = cities.find((c) => String(c.id) === String(f.cityId));
    if (!city || !f.areaM2) { setEst({ error: t('owner.suggestNeed') }); return; }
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
    const body = { ...f, cityId: +f.cityId, priceMonthly: +f.priceMonthly, bedrooms: +f.bedrooms, bathrooms: f.bathrooms === '' || f.bathrooms == null ? null : +f.bathrooms, areaM2: +f.areaM2, address: f.address || null };
    if (!editing) delete body.isAvailable;
    try {
      const r = editing ? await api(`/apartments/${apt.id}`, { method: 'PUT', body }) : await api('/apartments', { method: 'POST', body });
      if (files.length) await upload(r.apartment.id, files);
      toast(editing ? t('owner.updated') : t('owner.created'));
      onSaved();
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };

  const removeImage = async (imgId) => {
    try { const r = await api(`/apartments/${apt.id}/images/${imgId}`, { method: 'DELETE' }); setImages(r.apartment.images); } catch (x) { setErr(x.message); }
  };

  return (
    <Modal title={editing ? t('owner.formEdit') : t('owner.formNew')} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <div className="form-grid">
          <div className="full"><label htmlFor="t">{t('owner.fTitle')}</label><input id="t" className="input" required minLength={5} maxLength={160} value={f.title} onChange={set('title')} /></div>
          <div><label htmlFor="c">{t('owner.fCity')}</label><select id="c" className="input" required value={f.cityId} onChange={set('cityId')}><option value="">{t('common.chooseOne')}</option>{cities.map((c) => <option key={c.id} value={c.id}>{cityName(c.name)}</option>)}</select></div>
          <div><label htmlFor="n">{t('owner.fNeighborhood')}</label><input id="n" className="input" required value={f.neighborhood} onChange={set('neighborhood')} /></div>
          <div className="full"><label htmlFor="a">{t('owner.fAddress')}</label><input id="a" className="input" value={f.address} onChange={set('address')} /></div>
          <div className="full">
            <span className="label-like">{t('owner.fExact')}</span>
            <p className="small muted" style={{ margin: '0 0 .5rem' }}>{t('owner.fExactHint')}</p>
            <Suspense fallback={<div className="map map-picker map-loading">{t('common.mapLoading')}</div>}>
              <LocationPicker value={{ latitude: f.latitude, longitude: f.longitude }} center={cityCenter} onChange={(c) => setF((prev) => ({ ...prev, ...c }))} />
            </Suspense>
            <div className="row" style={{ marginTop: '.5rem' }}>
              {f.latitude != null
                ? <><span className="small muted">{t('owner.pointChosen', { lat: f.latitude, lon: f.longitude })}</span><button type="button" className="btn btn-ghost btn-sm" onClick={() => setF((prev) => ({ ...prev, latitude: null, longitude: null }))}>{t('owner.removePoint')}</button></>
                : <span className="small muted">{t('owner.noPoint')}</span>}
            </div>
          </div>
          <div><label htmlFor="p">{t('owner.fPrice')}</label><input id="p" className="input" type="number" min="1" step="1" required value={f.priceMonthly} onChange={set('priceMonthly')} /></div>
          <div className="full">
            <button type="button" className="btn btn-ghost btn-sm" onClick={suggest}>{t('owner.suggest')}</button>
            {est?.error && <p className="small muted">{est.error}</p>}
            {est && !est.error && !est.available && <p className="small muted">{t('owner.suggestUntrained')}</p>}
            {est?.available && est.reliable === false && <p className="small muted">{t('owner.suggestCaution', { reason: translateMessage(est.reason) })}</p>}
            {est?.available && est.reliable !== false && <p className="small">{t('owner.suggestResult', { estimate: est.estimate, low: est.low, high: est.high, trained: est.trainedOn, r2: Number(est.r2).toFixed(2) })}</p>}
          </div>
          <div><label htmlFor="m2">{t('owner.fArea')}</label><input id="m2" className="input" type="number" min="1" required value={f.areaM2} onChange={set('areaM2')} /></div>
          <div><label htmlFor="b">{t('owner.fBedrooms')}</label><input id="b" className="input" type="number" min="0" max="20" required value={f.bedrooms} onChange={set('bedrooms')} /></div>
          <div><label htmlFor="ba">{t('owner.fBathrooms')}</label><input id="ba" className="input" type="number" min="0" max="10" value={f.bathrooms} onChange={set('bathrooms')} /></div>
          <div><label htmlFor="ty">{t('owner.fType')}</label><select id="ty" className="input" value={f.type} onChange={set('type')}>{TYPES.map((k) => <option key={k} value={k}>{typeLabel(k)}</option>)}</select></div>
          <div className="row" style={{ alignItems: 'center', gap: '1.2rem', minHeight: 'var(--tap)' }}>
            <label style={{ margin: 0 }}><input type="checkbox" checked={f.furnished} onChange={set('furnished')} /> {t('owner.fFurnished')}</label>
            {editing && <label style={{ margin: 0 }}><input type="checkbox" checked={f.isAvailable} onChange={set('isAvailable')} /> {t('owner.fAvailable')}</label>}
          </div>
          <div className="full"><label htmlFor="d">{t('owner.fDescription')}</label><textarea id="d" className="input" required minLength={20} maxLength={5000} value={f.description} onChange={set('description')} /></div>
          <div className="full">
            <label htmlFor="img">{t('owner.fPhotos')}</label>
            {editing && images.length > 0 && <div className="upload-grid" style={{ marginBottom: '.6rem' }}>{images.map((im) => <div className="thumb" key={im.id}><img src={imgUrl(im.url)} alt="" onError={onImgError} /><button type="button" onClick={() => removeImage(im.id)} aria-label={t('owner.removePhoto')}>×</button></div>)}</div>}
            <input id="img" className="input" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => setFiles([...e.target.files])} />
            {files.length > 0 && <p className="small muted">{t('owner.filesReady', { count: files.length })}</p>}
          </div>
        </div>
        <ErrorBox error={err} />
        <div className="row" style={{ justifyContent: 'flex-end' }}><button type="button" className="btn btn-ghost" onClick={onClose}>{t('common.cancel')}</button><button className="btn btn-primary" disabled={busy}>{busy ? t('common.saving') : t('common.save')}</button></div>
      </form>
    </Modal>
  );
}

export default function OwnerDashboard() {
  const { t } = useTranslation();
  useTitle(t('meta.ownerTitle'));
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
    if (!window.confirm(t('owner.confirmDelete', { title: a.title }))) return;
    try { await api(`/apartments/${a.id}`, { method: 'DELETE' }); toast(t('owner.deleted')); load(); } catch (e) { toast(e.message, true); }
  };
  const decide = async (id, status) => {
    try { await api(`/reservations/${id}/status`, { method: 'PATCH', body: { status } }); toast(status === 'accepted' ? t('owner.accepted') : t('owner.rejected')); load(); } catch (e) { toast(e.message, true); }
  };

  const pending = reqs?.filter((r) => r.status === 'pending').length ?? 0;

  return (
    <div className="container dash">
      <div className="dash-head">
        <div><h1>{t('owner.title')}</h1><p className="muted">{t('owner.subtitle')}</p></div>
        <button className="btn btn-primary" onClick={() => setForm('new')}>{t('owner.newListing')}</button>
      </div>
      <div className="dash-shell has-side">
      <aside className="dash-side"><span className="side-title">{t('owner.manage')}</span>
      <div className="tabs" role="tablist" aria-orientation="vertical">
        <button role="tab" aria-selected={tab === 'listings'} className={tab === 'listings' ? 'on' : ''} onClick={() => setTab('listings')}>{t('owner.tabListings')}</button>
        <button role="tab" aria-selected={tab === 'requests'} className={tab === 'requests' ? 'on' : ''} onClick={() => setTab('requests')}>{t('owner.tabRequests')} {pending > 0 && <span className="badge-dot">{pending}</span>}</button>
      </div></aside>
      <div className="dash-main">
      <div className="kpis">
        <div className="kpi"><span>{t('owner.kpiListings')}</span><strong>{apts?.length ?? '…'}</strong></div>
        <div className="kpi"><span>{t('owner.kpiPublished')}</span><strong>{apts ? apts.filter((a) => a.status === 'approved').length : '…'}</strong></div>
        <div className="kpi"><span>{t('owner.kpiPendingApproval')}</span><strong>{apts ? apts.filter((a) => a.status === 'pending').length : '…'}</strong></div>
        <div className="kpi"><span>{t('owner.kpiNewRequests')}</span><strong>{reqs ? pending : '…'}</strong></div>
      </div>

      {tab === 'listings' && (!apts ? <Spinner /> : !apts.length ? (
        <div className="empty"><h3>{t('owner.noListingsTitle')}</h3><p className="muted">{t('owner.noListingsText')}</p><button className="btn btn-primary" onClick={() => setForm('new')}>{t('owner.createListing')}</button></div>
      ) : (
        <div className="panel table-wrap"><table>
          <thead><tr><th>{t('owner.colListing')}</th><th className="num">{t('owner.colPrice')}</th><th>{t('owner.colStatus')}</th><th className="num">{t('owner.colViews')}</th><th /></tr></thead>
          <tbody>{apts.map((a) => (
            <tr key={a.id}>
              <td><Link className="mini-apt" to={`/banesat/${a.id}`}><img src={imgUrl(a.cover)} alt="" onError={onImgError} /><div><strong>{a.title.slice(0, 55)}</strong><div className="small muted">{a.neighborhood}, {cityName(a.city)} · {bedroomsLabel(a.bedrooms)} · {a.area_m2} m²</div></div></Link></td>
              <td className="num">{money(a.price_monthly)}</td>
              <td><Chip status={a.status} />{!a.is_available && <span className="chip" style={{ marginLeft: 6 }}>{t('owner.notFree')}</span>}</td>
              <td className="num">{a.views}</td>
              <td><div className="row" style={{ flexWrap: 'nowrap' }}><button className="btn btn-ghost btn-sm" onClick={() => edit(a)}>{t('common.edit')}</button><button className="btn btn-danger btn-sm" onClick={() => remove(a)}>{t('common.delete')}</button></div></td>
            </tr>))}</tbody>
        </table></div>
      ))}

      {tab === 'requests' && (!reqs ? <Spinner /> : !reqs.length ? <div className="empty"><p className="muted">{t('owner.noRequests')}</p></div> : (
        <div className="panel table-wrap"><table>
          <thead><tr><th>{t('owner.colApartment')}</th><th>{t('owner.colRenter')}</th><th>{t('owner.colDates')}</th><th className="num">{t('owner.colTotal')}</th><th>{t('owner.colStatus')}</th><th /></tr></thead>
          <tbody>{reqs.map((r) => (
            <tr key={r.id}>
              <td><div className="mini-apt"><img src={imgUrl(r.cover)} alt="" onError={onImgError} /><strong>{r.apartment_title.slice(0, 40)}</strong></div></td>
              <td><strong>{r.renter_name}</strong><div className="small muted">{r.renter_email}{r.renter_phone ? ` · ${r.renter_phone}` : ''}</div>{r.note && <div className="small" style={{ fontStyle: 'italic' }}>“{r.note}”</div>}</td>
              <td>{dateFmt(r.start_date)} → {dateFmt(r.end_date)}</td>
              <td className="num">{money2(r.total_price)}</td>
              <td><Chip status={r.status} /></td>
              <td>{r.status === 'pending' && <div className="row" style={{ flexWrap: 'nowrap' }}><button className="btn btn-success btn-sm" onClick={() => decide(r.id, 'accepted')}>{t('owner.accept')}</button><button className="btn btn-danger btn-sm" onClick={() => decide(r.id, 'rejected')}>{t('owner.reject')}</button></div>}</td>
            </tr>))}</tbody>
        </table></div>
      ))}

      </div>
      </div>

      {form && <ListingForm apt={form === 'new' ? null : form} cities={cities} onClose={() => setForm(null)} onSaved={() => { setForm(null); load(); }} />}
    </div>
  );
}
