import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api, imgUrl, onImgError } from '../api';
import { useAuth } from '../auth';
import { useFavorite } from '../useFavorite';
import { useTitle } from '../useTitle';
import LocationSection from '../components/LocationSection';
import { LANGUAGES } from '../i18n';
import { bedroomsLabel, cityName, money, money2, typeLabel } from '../format';
import { AreaIcon, BathIcon, BedIcon, Chip, ErrorBox, HeartIcon, HomeIcon, PhoneIcon, PinIcon, SofaIcon, Spinner, useToast } from '../components/ui';

const today = () => new Date().toISOString().slice(0, 10);

export default function ApartmentDetail() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const { user } = useAuth();
  const { on: isFav, toggle: fav } = useFavorite(Number(id));
  const nav = useNavigate();
  const toast = useToast();
  const [apt, setApt] = useState(null);
  const [error, setError] = useState('');
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [res, setRes] = useState({ startDate: '', endDate: '', note: '' });
  const [resErr, setResErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => { setApt(null); setError(''); setActive(0); setZoom(false); api(`/apartments/${id}`, { params: { lang: i18n.language } }).then((r) => setApt(r.apartment)).catch((e) => setError(e.message)); }, [id, user?.id, i18n.language]);

  useTitle(apt?.title);

  const photoCount = apt?.images.length || 0;
  useEffect(() => {
    if (!zoom || photoCount < 1) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setZoom(false);
      else if (e.key === 'ArrowRight') setActive((a) => (a + 1) % photoCount);
      else if (e.key === 'ArrowLeft') setActive((a) => (a - 1 + photoCount) % photoCount);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoom, photoCount]);

  if (error) return <div className="container section center"><h2>{t('detail.notFound')}</h2><p className="muted">{error}</p><Link to="/banesat" className="btn btn-dark">{t('detail.backToList')}</Link></div>;
  if (!apt) return <Spinner />;

  const isRenter = user?.role === 'renter';
  const images = apt.images.length ? apt.images : [{ id: 0, url: null }];
  const hasPhoto = apt.images.length > 0;
  const nights = res.startDate && res.endDate ? Math.round((Date.parse(res.endDate) - Date.parse(res.startDate)) / 86400000) : 0;
  const total = nights > 0 ? (apt.price_monthly * nights) / 30 : 0;
  const step = (d) => setActive((a) => (a + d + images.length) % images.length);
  const thumbStart = Math.min(Math.max(active - 1, 0), Math.max(images.length - 4, 0));
  const needLogin = () => nav('/kycu', { state: { from: `/banesat/${apt.id}` } });

  const reserve = async (e) => {
    e.preventDefault(); setResErr('');
    if (!user) return needLogin();
    setBusy(true);
    try {
      await api('/reservations', { method: 'POST', body: { apartmentId: apt.id, ...res, note: res.note || undefined } });
      toast(t('detail.requestSent'));
      nav('/paneli');
    } catch (err) { setResErr(err.message); } finally { setBusy(false); }
  };

  const contact = async (e) => {
    e.preventDefault();
    if (!user) return needLogin();
    try {
      await api('/messages', { method: 'POST', body: { recipientId: apt.owner_id, apartmentId: apt.id, body: msg } });
      setMsg(''); setSent(true); toast(t('detail.messageSent'));
    } catch (err) { toast(err.message, true); }
  };

  return (
    <div className="container fade-in" style={{ paddingTop: '1.2rem' }}>
      <p className="crumbs"><Link to="/banesat">{t('nav.apartments')}</Link> › <Link to={`/banesat?city=${apt.city}`}>{cityName(apt.city)}</Link> › {apt.neighborhood}</p>
      {apt.status !== 'approved' && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{t('detail.notPublic')} <Chip status={apt.status} /></div>}

      <div className={`gallery ${images.length > 1 ? '' : 'single'}`}>
        <div className={`main ${hasPhoto ? 'zoomable' : ''}`} onClick={() => hasPhoto && setZoom(true)}><img src={imgUrl(images[active].url)} alt={apt.title} onError={onImgError} />
          {images.length > 1 && <span className="count">{active + 1} / {images.length}</span>}
          {images.length > 1 && <button type="button" className="g-nav prev" aria-label={t('detail.prevPhoto')} onClick={(e) => { e.stopPropagation(); step(-1); }}>‹</button>}
          {images.length > 1 && <button type="button" className="g-nav next" aria-label={t('detail.nextPhoto')} onClick={(e) => { e.stopPropagation(); step(1); }}>›</button>}
        </div>
        {images.length > 1 && <div className="thumbs">
          {images.slice(thumbStart, thumbStart + 4).map((im, k) => { const i = thumbStart + k; return <button key={im.id} className={i === active ? 'on' : ''} onClick={() => setActive(i)} aria-label={t('detail.photoN', { n: i + 1 })} aria-current={i === active ? 'true' : undefined}><img src={imgUrl(im.url)} alt="" loading="lazy" onError={onImgError} /></button>; })}
        </div>}
      </div>
      {zoom && <div className="lightbox" role="dialog" aria-modal="true" aria-label={apt.title} onClick={() => setZoom(false)}>
        <img src={imgUrl(images[active].url)} alt={apt.title} onError={onImgError} />
        {images.length > 1 && <button type="button" className="g-nav prev" aria-label={t('detail.prevPhoto')} onClick={(e) => { e.stopPropagation(); step(-1); }}>‹</button>}
        {images.length > 1 && <button type="button" className="g-nav next" aria-label={t('detail.nextPhoto')} onClick={(e) => { e.stopPropagation(); step(1); }}>›</button>}
        <button type="button" className="g-close" aria-label={t('common.close')} onClick={() => setZoom(false)}>×</button>
        {images.length > 1 && <span className="g-count">{active + 1} / {images.length}</span>}
      </div>}

      <div className="detail-layout">
        <article>
          <div className="row spread" style={{ alignItems: 'flex-start' }}>
            <div style={{ minWidth: 0, flex: '1 1 320px' }}><span className="apt-loc"><PinIcon /> {apt.neighborhood}, {cityName(apt.city)}</span><h1 className="detail-title">{apt.title}</h1>{apt.address && <p className="muted" style={{ margin: 0 }}>{apt.address}</p>}</div>
            <button className={`btn ${isFav ? 'btn-dark' : 'btn-ghost'}`} onClick={fav} aria-pressed={isFav}><HeartIcon /> {isFav ? t('detail.saved') : t('detail.save')}</button>
          </div>
          <div className="facts">
            <div className="fact"><BedIcon /><div><strong>{bedroomsLabel(apt.bedrooms)}</strong><span>{t('detail.bedroomsLabel')}</span></div></div>
            {apt.bathrooms != null && <div className="fact"><BathIcon /><div><strong>{apt.bathrooms}</strong><span>{t('detail.bathroomsLabel')}</span></div></div>}
            <div className="fact"><AreaIcon /><div><strong>{apt.area_m2} m²</strong><span>{t('detail.areaLabel')}</span></div></div>
            <div className="fact"><HomeIcon /><div><strong>{typeLabel(apt.type)}</strong><span>{t('detail.typeLabel')}</span></div></div>
            <div className="fact"><SofaIcon /><div><strong>{apt.furnished == null ? t('common.unknown') : apt.furnished ? t('common.yes') : t('common.no')}</strong><span>{t('detail.furnishedLabel')}</span></div></div>
          </div>
          <h3>{t('detail.description')}</h3>
          <p style={{ whiteSpace: 'pre-line' }} lang={apt.description_lang || 'sq'}>{apt.description}</p>
          {i18n.language !== 'sq' && apt.description_lang !== i18n.language && <p className="muted small">{t('detail.descriptionFallback', { language: LANGUAGES.find((l) => l.code === i18n.language)?.name })}</p>}
          <LocationSection apt={apt} />
          <h3 style={{ marginTop: '1.5rem' }}>{t('detail.owner')}</h3>
          <div className="panel owner-card">
            <div className="row" style={{ flexWrap: 'nowrap', minWidth: 0 }}>
              <span className="avatar" aria-hidden="true">{apt.owner_name?.[0]}</span>
              <div style={{ minWidth: 0 }}><strong>{apt.owner_name}</strong>{user && apt.owner_phone && <div className="muted small row" style={{ gap: '.4rem' }}><PhoneIcon /> {apt.owner_phone}</div>}{!user && <div className="muted small">{t('detail.loginForContact')}</div>}</div>
            </div>
            <span className="muted small">{t('detail.views', { count: apt.views })}</span>
          </div>
        </article>

        <aside className="stack">
          <div className="panel sticky" id="reserve">
            <div className="price-big">{money(apt.price_monthly)} <small>{t('common.perMonth')}</small></div>
            {user && !isRenter ? (
              <p className="muted">{t('detail.renterOnly')}</p>
            ) : (
              <form onSubmit={reserve} className="stack" style={{ marginTop: '1rem' }}>
                <div className="form-grid">
                  <div><label htmlFor="sd">{t('detail.from')}</label><input id="sd" className="input" type="date" min={today()} required value={res.startDate} onChange={(e) => setRes({ ...res, startDate: e.target.value })} /></div>
                  <div><label htmlFor="ed">{t('detail.until')}</label><input id="ed" className="input" type="date" min={res.startDate || today()} required value={res.endDate} onChange={(e) => setRes({ ...res, endDate: e.target.value })} /></div>
                </div>
                <div><label htmlFor="rn">{t('detail.noteLabel')}</label><textarea id="rn" className="input" style={{ minHeight: 70 }} maxLength={500} value={res.note} onChange={(e) => setRes({ ...res, note: e.target.value })} /></div>
                {nights > 0 && <div className="alert alert-ok">{t('detail.nightsEstimate', { count: nights, total: money2(total) })}</div>}
                <ErrorBox error={resErr} />
                <button className="btn btn-primary btn-block" disabled={busy}>{user ? t('detail.sendRequest') : t('detail.loginToReserve')}</button>
              </form>
            )}
            <hr />
            {user?.id === apt.owner_id ? <p className="muted small">{t('detail.yourListing')}</p> : (
              <form onSubmit={contact} className="stack">
                <label htmlFor="cm">{t('detail.contactOwner')}</label>
                <textarea id="cm" className="input" style={{ minHeight: 80 }} required maxLength={2000} placeholder={t('detail.contactPlaceholder')} value={msg} onChange={(e) => { setMsg(e.target.value); setSent(false); }} />
                <button className="btn btn-dark btn-block" disabled={!msg.trim()}>{t('detail.sendMessage')}</button>
                {sent && <p className="small" style={{ color: 'var(--ok)' }}>{t('detail.messageSentInline')} <Link to="/mesazhet">{t('detail.viewChat')}</Link></p>}
              </form>
            )}
          </div>
        </aside>
      </div>
      {user?.id !== apt.owner_id && (!user || isRenter) && (
        <div className="mobile-bar">
          <div className="price-big">{money(apt.price_monthly)} <small>{t('common.perMonth')}</small></div>
          <a className="btn btn-primary" href="#reserve" onClick={(e) => { e.preventDefault(); document.getElementById('reserve')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>{t('detail.reserve')}</a>
        </div>
      )}
    </div>
  );
}
