import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import ApartmentCard from '../components/ApartmentCard';
import { Spinner } from '../components/ui';

export default function Favorites() {
  const { favorites } = useAuth();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/favorites').then((r) => setItems(r.favorites)).catch((e) => setError(e.message)); }, []);
  // Removing a favourite from a card updates context; mirror it here without refetching
  const visible = items?.filter((a) => favorites.has(a.id));

  return (
    <div className="container dash">
      <div className="dash-head"><div><h1>Të preferuarat</h1><p className="muted">Banesat që keni ruajtur për t'i parë më vonë.</p></div></div>
      {error && <div className="alert alert-error">{error}</div>}
      {!items && !error && <Spinner />}
      {visible && (visible.length
        ? <div className="grid">{visible.map((a) => <ApartmentCard key={a.id} apt={a} />)}</div>
        : <div className="empty"><h3>Ende nuk keni asnjë të preferuar</h3><p className="muted">Shtypni ♥ në çdo banesë për ta ruajtur këtu.</p><Link className="btn btn-dark" to="/banesat">Shfleto banesat</Link></div>)}
    </div>
  );
}
