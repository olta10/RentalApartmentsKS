import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api, imgUrl, onImgError } from '../api';
import { useAuth } from '../auth';
import { cityName, dateFmt, money, money2 } from '../format';
import { Chip, Spinner, useToast } from '../components/ui';
import { useTitle } from '../useTitle';

export default function RenterDashboard() {
  const { t } = useTranslation();
  useTitle(t('meta.renterTitle'));
  const { user, favorites } = useAuth();
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [filter, setFilter] = useState('all');
  const load = () => api('/reservations/mine').then((r) => setRows(r.reservations)).catch((e) => toast(e.message, true));
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!window.confirm(t('renter.confirmCancel'))) return;
    try { await api(`/reservations/${id}/status`, { method: 'PATCH', body: { status: 'cancelled' } }); toast(t('renter.cancelled')); load(); } catch (e) { toast(e.message, true); }
  };

  const count = (s) => rows?.filter((r) => r.status === s).length ?? 0;
  const shown = rows?.filter((r) => filter === 'all' || r.status === filter);

  return (
    <div className="container dash">
      <div className="dash-head"><div><h1>{t('renter.hello', { name: user.fullName.split(' ')[0] })}</h1><p className="muted">{t('renter.subtitle')}</p></div><Link className="btn btn-primary" to="/banesat">{t('renter.findApartment')}</Link></div>
      <div className="dash-shell has-side">
      <aside className="dash-side"><span className="side-title">{t('renter.account')}</span>
        <nav className="tabs" aria-label={t('renter.panelNav')}>
          <NavLink to="/paneli" end className="side-link">{t('renter.tabReservations')}</NavLink>
          <NavLink to="/te-preferuarat" className="side-link">{t('renter.tabFavorites')}</NavLink>
          <NavLink to="/mesazhet" className="side-link">{t('renter.tabMessages')}</NavLink>
        </nav></aside>
      <div className="dash-main">
      <div className="kpis">
        <div className="kpi"><span>{t('renter.kpiTotal')}</span><strong>{rows?.length ?? '…'}</strong></div>
        <div className="kpi"><span>{t('renter.kpiPending')}</span><strong>{rows ? count('pending') : '…'}</strong></div>
        <div className="kpi"><span>{t('renter.kpiAccepted')}</span><strong>{rows ? count('accepted') : '…'}</strong></div>
        <div className="kpi"><span>{t('renter.kpiFavorites')}</span><strong><Link to="/te-preferuarat">{favorites.size}</Link></strong></div>
      </div>

      <div className="panel">
        <div className="row spread" style={{ marginBottom: '1rem' }}>
          <h3 style={{ margin: 0 }}>{t('renter.myReservations')}</h3>
          <select className="input" style={{ width: 'auto', minWidth: 160 }} value={filter} onChange={(e) => setFilter(e.target.value)} aria-label={t('renter.filterByStatus')}>
            <option value="all">{t('renter.filterAll')}</option><option value="pending">{t('renter.filterPending')}</option><option value="accepted">{t('renter.filterAccepted')}</option><option value="rejected">{t('renter.filterRejected')}</option><option value="cancelled">{t('renter.filterCancelled')}</option>
          </select>
        </div>
        {!rows ? <Spinner /> : !shown.length ? (
          <div className="empty" style={{ border: 0 }}><p className="muted">{rows.length ? t('renter.noneForStatus') : t('renter.noneYet')}</p><Link className="btn btn-dark" to="/banesat">{t('renter.findApartment')}</Link></div>
        ) : (
          <div className="table-wrap"><table>
            <thead><tr><th>{t('renter.colApartment')}</th><th>{t('renter.colDates')}</th><th className="num">{t('renter.colTotal')}</th><th>{t('renter.colStatus')}</th><th>{t('renter.colSent')}</th><th /></tr></thead>
            <tbody>{shown.map((r) => (
              <tr key={r.id}>
                <td><Link className="mini-apt" to={`/banesat/${r.apartment_id}`}><img src={imgUrl(r.cover)} alt="" onError={onImgError} /><div><strong>{r.apartment_title.slice(0, 48)}</strong><div className="small muted">{r.neighborhood}, {cityName(r.city)} · {money(r.price_monthly)}{t('common.perMonthShort')}</div></div></Link></td>
                <td>{dateFmt(r.start_date)} → {dateFmt(r.end_date)}</td>
                <td className="num">{money2(r.total_price)}</td>
                <td><Chip status={r.status} /></td>
                <td className="muted small">{dateFmt(r.created_at)}</td>
                <td>{['pending', 'accepted'].includes(r.status) && <button className="btn btn-danger btn-sm" onClick={() => cancel(r.id)}>{t('renter.cancel')}</button>}</td>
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
