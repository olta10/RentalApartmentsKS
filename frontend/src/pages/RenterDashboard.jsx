import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { api, imgUrl, onImgError } from '../api';
import { useAuth } from '../auth';
import { dateFmt, money, money2 } from '../format';
import { Chip, Spinner, useToast } from '../components/ui';
import { useTitle } from '../useTitle';

export default function RenterDashboard() {
  useTitle('Rezervimet e mia');
  const { user, favorites } = useAuth();
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [filter, setFilter] = useState('all');
  const load = () => api('/reservations/mine').then((r) => setRows(r.reservations)).catch((e) => toast(e.message, true));
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!window.confirm('Jeni të sigurt që doni ta anuloni këtë rezervim?')) return;
    try { await api(`/reservations/${id}/status`, { method: 'PATCH', body: { status: 'cancelled' } }); toast('Rezervimi u anulua.'); load(); } catch (e) { toast(e.message, true); }
  };

  const count = (s) => rows?.filter((r) => r.status === s).length ?? 0;
  const shown = rows?.filter((r) => filter === 'all' || r.status === filter);

  return (
    <div className="container dash">
      <div className="dash-head"><div><h1>Përshëndetje, {user.fullName.split(' ')[0]}</h1><p className="muted">Historiku i rezervimeve dhe kërkesave tuaja.</p></div><Link className="btn btn-primary" to="/banesat">Gjej një banesë</Link></div>
      <div className="dash-shell has-side">
      <aside className="dash-side"><span className="side-title">Llogaria ime</span>
        <nav className="tabs" aria-label="Paneli">
          <NavLink to="/paneli" end className="side-link">Rezervimet</NavLink>
          <NavLink to="/te-preferuarat" className="side-link">Të preferuarat</NavLink>
          <NavLink to="/mesazhet" className="side-link">Mesazhet</NavLink>
        </nav></aside>
      <div className="dash-main">
      <div className="kpis">
        <div className="kpi"><span>Kërkesa gjithsej</span><strong>{rows?.length ?? '…'}</strong></div>
        <div className="kpi"><span>Në pritje</span><strong>{rows ? count('pending') : '…'}</strong></div>
        <div className="kpi"><span>Të pranuara</span><strong>{rows ? count('accepted') : '…'}</strong></div>
        <div className="kpi"><span>Të preferuara</span><strong><Link to="/te-preferuarat">{favorites.size}</Link></strong></div>
      </div>

      <div className="panel">
        <div className="row spread" style={{ marginBottom: '1rem' }}>
          <h3 style={{ margin: 0 }}>Rezervimet e mia</h3>
          <select className="input" style={{ width: 'auto', minWidth: 160 }} value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filtro sipas statusit">
            <option value="all">Të gjitha</option><option value="pending">Në pritje</option><option value="accepted">Të pranuara</option><option value="rejected">Të refuzuara</option><option value="cancelled">Të anuluara</option>
          </select>
        </div>
        {!rows ? <Spinner /> : !shown.length ? (
          <div className="empty" style={{ border: 0 }}><p className="muted">{rows.length ? 'Asnjë rezervim me këtë status.' : 'Ende nuk keni dërguar asnjë kërkesë.'}</p><Link className="btn btn-dark" to="/banesat">Gjej një banesë</Link></div>
        ) : (
          <div className="table-wrap"><table>
            <thead><tr><th>Banesa</th><th>Datat</th><th className="num">Totali</th><th>Statusi</th><th>Dërguar</th><th /></tr></thead>
            <tbody>{shown.map((r) => (
              <tr key={r.id}>
                <td><Link className="mini-apt" to={`/banesat/${r.apartment_id}`}><img src={imgUrl(r.cover)} alt="" onError={onImgError} /><div><strong>{r.apartment_title.slice(0, 48)}</strong><div className="small muted">{r.neighborhood}, {r.city} · {money(r.price_monthly)}/muaj</div></div></Link></td>
                <td>{dateFmt(r.start_date)} → {dateFmt(r.end_date)}</td>
                <td className="num">{money2(r.total_price)}</td>
                <td><Chip status={r.status} /></td>
                <td className="muted small">{dateFmt(r.created_at)}</td>
                <td>{['pending', 'accepted'].includes(r.status) && <button className="btn btn-danger btn-sm" onClick={() => cancel(r.id)}>Anulo</button>}</td>
              </tr>))}
            </tbody>
          </table></div>
        )}
      </div>
      </div>
      </div>
    </div>
  );
}
