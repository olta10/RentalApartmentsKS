import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { imgUrl, onImgError } from '../api';
import { bedroomsLabel, cityName, money, typeLabel } from '../format';
import { useFavorite } from '../useFavorite';
import { AreaIcon, BathIcon, BedIcon, HeartIcon, PinIcon, SofaIcon } from './ui';

const isNew = (d) => d && Date.now() - new Date(String(d).replace(' ', 'T')).getTime() < 7 * 86400000;

export default function ApartmentCard({ apt }) {
  const { t } = useTranslation();
  const { on, toggle } = useFavorite(apt.id);
  const onFav = (e) => { e.preventDefault(); toggle(); };   // the card itself is a link

  return (
    <Link to={`/banesat/${apt.id}`} className="card fade-in">
      <div className="apt-img">
        <img src={imgUrl(apt.cover)} alt={apt.title} loading="lazy" onError={onImgError} />
        {apt.is_demo ? <span className="apt-badge demo">{t('common.demo')}</span> : isNew(apt.created_at) && <span className="apt-badge">{t('card.new')}</span>}
        <button className={`fav-btn ${on ? 'on' : ''}`} onClick={onFav} aria-label={on ? t('card.removeFavorite') : t('card.addFavorite')} aria-pressed={on}><HeartIcon /></button>
        <div className="apt-price">{money(apt.price_monthly)} <small>{t('card.perMonth')}</small></div>
      </div>
      <div className="apt-body">
        <div className="apt-loc"><PinIcon /> {apt.neighborhood}, {cityName(apt.city)}</div>
        <h3>{apt.title}</h3>
        <div className="apt-meta">
          <span><BedIcon /> {bedroomsLabel(apt.bedrooms)}</span>
          {apt.bathrooms != null && <span><BathIcon /> {t('card.bathrooms', { count: apt.bathrooms })}</span>}
          <span><AreaIcon /> {apt.area_m2} m²</span>
          <span>{typeLabel(apt.type)}</span>
          {apt.furnished ? <span><SofaIcon /> {t('card.furnished')}</span> : null}
        </div>
      </div>
    </Link>
  );
}
