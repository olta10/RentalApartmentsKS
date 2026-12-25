import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import { useAuth } from '../auth';
import ApartmentCard from '../components/ApartmentCard';
import { ArrowIcon, HeartIcon, Spinner, useToast } from '../components/ui';
import { useTitle } from '../useTitle';

export default function Favorites() {
  const { t } = useTranslation();
  useTitle(t('meta.favoritesTitle'));
  const { favorites, toggleFavorite } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/favorites').then((r) => setItems(r.favorites)).catch((e) => setError(e.message)); }, []);
  const visible = items?.filter((a) => favorites.has(a.id));

  const remove = async (a) => {
    try { await toggleFavorite(a.id); toast(t('detail.favRemoved')); } catch (e) { toast(e.message, true); }
  };

  return (
    <div className="container dash">
      <div className="dash-head">
        <div>
          <h1>{t('favorites.title')}</h1>
          <p className="muted" aria-live="polite">{visible ? (visible.length ? t('favorites.saved', { count: visible.length }) : t('favorites.hint')) : ' '}</p>
        </div>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {!items && !error && <Spinner />}
      {visible && (visible.length
        ? <div className="grid">{visible.map((a) => (
          <div key={a.id} className="fav-item">
            <ApartmentCard apt={a} />
            <button type="button" className="btn btn-ghost btn-sm btn-block" onClick={() => remove(a)}>{t('favorites.remove')}</button>
          </div>))}</div>
        : (
          <div className="empty empty-fav">
            <span className="empty-icon" aria-hidden="true"><HeartIcon /></span>
            <h3>{t('favorites.emptyTitle')}</h3>
            <p className="muted">{t('favorites.emptyText')}</p>
            <Link className="btn btn-primary" to="/banesat">{t('favorites.explore')} <ArrowIcon /></Link>
          </div>
        ))}
    </div>
  );
}
