import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, imgUrl, onImgError } from '../api';
import { useAuth } from '../auth';
import { useFavorite } from '../useFavorite';
import { useTitle } from '../useTitle';
import LocationSection from '../components/LocationSection';
import { money, money2, TYPE_LABEL, bedroomsLabel } from '../format';
import { AreaIcon, BathIcon, BedIcon, Chip, ErrorBox, HeartIcon, HomeIcon, PhoneIcon, PinIcon, SofaIcon, Spinner, useToast } from '../components/ui';

const today = () => new Date().toISOString().slice(0, 10);

export default function ApartmentDetail() {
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

  useEffect(() => { setApt(null); api(`/apartments/${id}`).then((r) => setApt(r.apartment)).catch((e) => setError(e.message)); }, [id, user?.id]);

  useTitle(apt?.title);

  if (error) return <div className="container section center"><h2>Banesa nuk u gjet</h2><p className="muted">{error}</p><Link to="/banesat" className="btn btn-dark">Kthehu te banesat</Link></div>;
  if (!apt) return <Spinner />;

  const isRenter = user?.role === 'renter';
  const images = apt.images.length ? apt.images : [{ id: 0, url: null }];
  const hasPhoto = apt.images.length > 0;
  const nights = res.startDate && res.endDate ? Math.round((Date.parse(res.endDate) - Date.parse(res.startDate)) / 86400000) : 0;
  const total = nights > 0 ? (apt.price_monthly * nights) / 30 : 0;
  const needLogin = () => nav('/kycu', { state: { from: `/banesat/${apt.id}` } });

  const reserve = async (e) => {
    e.preventDefault(); setResErr('');
    if (!user) return needLogin();
    setBusy(true);
    try {
      await api('/reservations', { method: 'POST', body: { apartmentId: apt.id, ...res, note: res.note || undefined } });
      toast('Kërkesa u dërgua! Pronari do t\'ju përgjigjet së shpejti.');
      nav('/paneli');
    } catch (err) { setResErr(err.message); } finally { setBusy(false); }
  };

  const contact = async (e) => {
    e.preventDefault();
    if (!user) return needLogin();
    try {
      await api('/messages', { method: 'POST', body: { recipientId: apt.owner_id, apartmentId: apt.id, body: msg } });
      setMsg(''); setSent(true); toast('Mesazhi u dërgua.');
    } catch (err) { toast(err.message, true); }
  };

  return (
    <div className="container fade-in" style={{ paddingTop: '1.2rem' }}>
      <p className="crumbs"><Link to="/banesat">Banesat</Link> › <Link to={`/banesat?city=${apt.city}`}>{apt.city}</Link> › {apt.neighborhood}</p>
      {apt.is_demo ? <div className="demo-banner">Njoftim demonstrues: të dhënat janë shembull dhe nuk përfaqësojnë një pronë reale.</div> : null}
      {apt.status !== 'approved' && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>Ky njoftim nuk është publik: <Chip status={apt.status} /></div>}

      <div className={`gallery ${images.length > 1 ? '' : 'single'}`}>
        <div className={`main ${hasPhoto ? 'zoomable' : ''}`} onClick={() => hasPhoto && setZoom(true)}><img src={imgUrl(images[active].url)} alt={apt.title} onError={onImgError} />{images.length > 1 && <span className="count">{active + 1} / {images.length}</span>}</div>
        {images.length > 1 && <div className="thumbs">
          {images.slice(0, 4).map((im, i) => <button key={im.id} className={i === active ? 'on' : ''} onClick={() => setActive(i)} aria-label={`Fotografia ${i + 1}`}><img src={imgUrl(im.url)} alt="" loading="lazy" onError={onImgError} /></button>)}
        </div>}
      </div>
      {zoom && <div className="lightbox" onClick={() => setZoom(false)}><img src={imgUrl(images[active].url)} alt={apt.title} onError={onImgError} /></div>}

      <div className="detail-layout">
        <article>
          <div className="row spread" style={{ alignItems: 'flex-start' }}>
            <div style={{ minWidth: 0, flex: '1 1 320px' }}><span className="apt-loc"><PinIcon /> {apt.neighborhood}, {apt.city}</span><h1 className="detail-title">{apt.title}</h1>{apt.address && <p className="muted" style={{ margin: 0 }}>{apt.address}</p>}</div>
            <button className={`btn ${isFav ? 'btn-dark' : 'btn-ghost'}`} onClick={fav} aria-pressed={isFav}><HeartIcon /> {isFav ? 'Ruajtur' : 'Ruaj'}</button>
          </div>
          <div className="facts">
            <div className="fact"><BedIcon /><div><strong>{bedroomsLabel(apt.bedrooms)}</strong><span>Dhoma gjumi</span></div></div>
            <div className="fact"><BathIcon /><div><strong>{apt.bathrooms}</strong><span>Banjo</span></div></div>
            <div className="fact"><AreaIcon /><div><strong>{apt.area_m2} m²</strong><span>Sipërfaqja</span></div></div>
            <div className="fact"><HomeIcon /><div><strong>{TYPE_LABEL[apt.type]}</strong><span>Lloji</span></div></div>
            <div className="fact"><SofaIcon /><div><strong>{apt.furnished == null ? 'Nuk dihet' : apt.furnished ? 'Po' : 'Jo'}</strong><span>I mobiluar</span></div></div>
          </div>
          <h3>Përshkrimi</h3>
          <p style={{ whiteSpace: 'pre-line' }}>{apt.description}</p>
          <LocationSection apt={apt} />
          <h3 style={{ marginTop: '1.5rem' }}>Pronari</h3>
          <div className="panel owner-card">
            <div className="row" style={{ flexWrap: 'nowrap', minWidth: 0 }}>
              <span className="avatar" aria-hidden="true">{apt.owner_name?.[0]}</span>
              <div style={{ minWidth: 0 }}><strong>{apt.owner_name}</strong>{user && apt.owner_phone && <div className="muted small row" style={{ gap: '.4rem' }}><PhoneIcon /> {apt.owner_phone}</div>}{!user && <div className="muted small">Kyçuni për të parë kontaktin.</div>}</div>
            </div>
            <span className="muted small">{apt.views} shikime</span>
          </div>
        </article>

        <aside className="stack">
          <div className="panel sticky" id="reserve">
            <div className="price-big">{money(apt.price_monthly)} <small>/ muaj</small></div>
            {user && !isRenter ? (
              <p className="muted">Vetëm llogaritë e qiramarrësve mund të dërgojnë kërkesa rezervimi.</p>
            ) : (
              <form onSubmit={reserve} className="stack" style={{ marginTop: '1rem' }}>
                <div className="form-grid">
                  <div><label htmlFor="sd">Nga</label><input id="sd" className="input" type="date" min={today()} required value={res.startDate} onChange={(e) => setRes({ ...res, startDate: e.target.value })} /></div>
                  <div><label htmlFor="ed">Deri</label><input id="ed" className="input" type="date" min={res.startDate || today()} required value={res.endDate} onChange={(e) => setRes({ ...res, endDate: e.target.value })} /></div>
                </div>
                <div><label htmlFor="rn">Mesazh për pronarin (opsionale)</label><textarea id="rn" className="input" style={{ minHeight: 70 }} maxLength={500} value={res.note} onChange={(e) => setRes({ ...res, note: e.target.value })} /></div>
                {nights > 0 && <div className="alert alert-ok">{nights} netë ≈ <strong>{money2(total)}</strong></div>}
                <ErrorBox error={resErr} />
                <button className="btn btn-primary btn-block" disabled={busy}>{user ? 'Dërgo kërkesën për rezervim' : 'Kyçu për të rezervuar'}</button>
              </form>
            )}
            <hr />
            {user?.id === apt.owner_id ? <p className="muted small">Ky është njoftimi juaj.</p> : (
              <form onSubmit={contact} className="stack">
                <label htmlFor="cm">Kontakto pronarin</label>
                <textarea id="cm" className="input" style={{ minHeight: 80 }} required maxLength={2000} placeholder="Përshëndetje, a është ende e lirë banesa?" value={msg} onChange={(e) => { setMsg(e.target.value); setSent(false); }} />
                <button className="btn btn-dark btn-block" disabled={!msg.trim()}>Dërgo mesazhin</button>
                {sent && <p className="small" style={{ color: 'var(--ok)' }}>✓ Mesazhi u dërgua. <Link to="/mesazhet">Shiko bisedën</Link></p>}
              </form>
            )}
          </div>
        </aside>
      </div>
      {user?.id !== apt.owner_id && (!user || isRenter) && (
        <div className="mobile-bar">
          <div className="price-big">{money(apt.price_monthly)} <small>/ muaj</small></div>
          <a className="btn btn-primary" href="#reserve" onClick={(e) => { e.preventDefault(); document.getElementById('reserve')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>Rezervo</a>
        </div>
      )}
    </div>
  );
}
