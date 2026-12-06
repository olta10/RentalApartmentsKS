import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { imgUrl } from '../api';
import { money, TYPE_LABEL, bedroomsLabel } from '../format';
import { HeartIcon, useToast } from './ui';

export default function ApartmentCard({ apt }) {
  const { user, favorites, toggleFavorite } = useAuth();
  const nav = useNavigate();
  const toast = useToast();
  const on = favorites.has(apt.id);

  const onFav = async (e) => {
    e.preventDefault();
    if (!user) return nav('/kycu', { state: { from: `/banesat/${apt.id}` } });
    if (user.role !== 'renter') return toast('Vetëm qiramarrësit mund të ruajnë të preferuara.', true);
    try { await toggleFavorite(apt.id); toast(on ? 'U hoq nga të preferuarat' : 'U ruajt te të preferuarat'); } catch (err) { toast(err.message, true); }
  };

  return (
    <Link to={`/banesat/${apt.id}`} className="card fade-in">
      <div className="apt-img">
        <img src={imgUrl(apt.cover)} alt={apt.title} loading="lazy" />
        <button className={`fav-btn ${on ? 'on' : ''}`} onClick={onFav} aria-label={on ? 'Hiq nga të preferuarat' : 'Shto te të preferuarat'} aria-pressed={on}><HeartIcon /></button>
        <div className="apt-price">{money(apt.price_monthly)} <small>/ muaj</small></div>
      </div>
      <div className="apt-body">
        <div className="apt-loc">{apt.neighborhood}, {apt.city}</div>
        <h3>{apt.title}</h3>
        <div className="apt-meta">
          <span>🛏 {bedroomsLabel(apt.bedrooms)}</span><span>📐 {apt.area_m2} m²</span><span>{TYPE_LABEL[apt.type]}</span>
          {apt.furnished ? <span>🛋 I mobiluar</span> : null}
        </div>
      </div>
    </Link>
  );
}
