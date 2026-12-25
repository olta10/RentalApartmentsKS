import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import ApartmentCard from '../components/ApartmentCard';
import { ArrowIcon, HeartIcon, Spinner, useToast } from '../components/ui';
import { useTitle } from '../useTitle';

export default function Favorites() {
  useTitle('Të preferuarat');
  const { favorites, toggleFavorite } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/favorites').then((r) => setItems(r.favorites)).catch((e) => setError(e.message)); }, []);
  const visible = items?.filter((a) => favorites.has(a.id));

  const remove = async (a) => {
    try { await toggleFavorite(a.id); toast('U hoq nga të preferuarat'); } catch (e) { toast(e.message, true); }
  };

  return (
    <div className="container dash">
      <div className="dash-head">
        <div>
          <h1>Të preferuarat</h1>
          <p className="muted" aria-live="polite">{visible ? (visible.length ? `${visible.length} ${visible.length === 1 ? 'banesë e ruajtur' : 'banesa të ruajtura'}` : 'Ruani banesat që ju pëlqejnë për t\'i parë më vonë.') : ' '}</p>
        </div>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {!items && !error && <Spinner />}
      {visible && (visible.length
        ? <div className="grid">{visible.map((a) => (
          <div key={a.id} className="fav-item">
            <ApartmentCard apt={a} />
            <button type="button" className="btn btn-ghost btn-sm btn-block" onClick={() => remove(a)}>Hiq nga të preferuarat</button>
          </div>))}</div>
        : (
          <div className="empty empty-fav">
            <span className="empty-icon" aria-hidden="true"><HeartIcon /></span>
            <h3>Ende nuk keni banesa të ruajtura</h3>
            <p className="muted">Shtypni zemrën në çdo banesë për ta ruajtur këtu. Të preferuarat ruhen në llogarinë tuaj dhe i gjeni kur të kyçeni përsëri.</p>
            <Link className="btn btn-primary" to="/banesat">Eksploro banesat <ArrowIcon /></Link>
          </div>
        ))}
    </div>
  );
}
