import { Link } from 'react-router-dom';
import { imgUrl, onImgError } from '../api';
import { money, TYPE_LABEL, bedroomsLabel } from '../format';
import { useFavorite } from '../useFavorite';
import { AreaIcon, BathIcon, BedIcon, HeartIcon, PinIcon, SofaIcon } from './ui';

const isNew = (d) => d && Date.now() - new Date(String(d).replace(' ', 'T')).getTime() < 7 * 86400000;

export default function ApartmentCard({ apt }) {
  const { on, toggle } = useFavorite(apt.id);
  const onFav = (e) => { e.preventDefault(); toggle(); };   // the card itself is a link

  return (
    <Link to={`/banesat/${apt.id}`} className="card fade-in">
      <div className="apt-img">
        <img src={imgUrl(apt.cover)} alt={apt.title} loading="lazy" onError={onImgError} />
        {apt.is_demo ? <span className="apt-badge demo">Demo</span> : isNew(apt.created_at) && <span className="apt-badge">I ri</span>}
        <button className={`fav-btn ${on ? 'on' : ''}`} onClick={onFav} aria-label={on ? 'Hiq nga të preferuarat' : 'Shto te të preferuarat'} aria-pressed={on}><HeartIcon /></button>
        <div className="apt-price">{money(apt.price_monthly)} <small>/ muaj</small></div>
      </div>
      <div className="apt-body">
        <div className="apt-loc"><PinIcon /> {apt.neighborhood}, {apt.city}</div>
        <h3>{apt.title}</h3>
        <div className="apt-meta">
          <span><BedIcon /> {bedroomsLabel(apt.bedrooms)}</span>
          {apt.bathrooms != null && <span><BathIcon /> {apt.bathrooms} banjo</span>}
          <span><AreaIcon /> {apt.area_m2} m²</span>
          <span>{TYPE_LABEL[apt.type]}</span>
          {apt.furnished ? <span><SofaIcon /> I mobiluar</span> : null}
        </div>
      </div>
    </Link>
  );
}
