import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api, imgUrl, onImgError } from '../api';
import { useAuth } from '../auth';
import { bedroomsLabel, cityName, dateFmt, money, money2, monthLabel, num, roleLabel, ROLES } from '../format';
import { BarList, Chip, Columns, Spinner, useToast } from '../components/ui';
import { useTitle } from '../useTitle';

function Src({ kind }) {
  const { t } = useTranslation();
  return kind === 'spark'
    ? <span className="src-tag src-spark" title={t('admin.srcSparkTip')}>Spark</span>
    : <span className="src-tag src-sql" title={t('admin.srcSqlTip')}>● MySQL</span>;
}

function Analytics() {
  const { t } = useTranslation();
  const toast = useToast();
  const [live, setLive] = useState(null);
  const [spark, setSpark] = useState(null);
  const [busy, setBusy] = useState('');
  const load = useCallback(() => {
    api('/analytics/overview').then(setLive).catch((e) => toast(e.message, true));
    api('/analytics/processed').then(setSpark).catch((e) => toast(e.message, true));
  }, [toast]);
  useEffect(() => { load(); }, [load]);

  const run = async (kind) => {
    setBusy(kind);
    try {
      const r = await api(kind === 'test' ? '/analytics/test-events' : '/analytics/backfill', { method: 'POST', body: kind === 'test' ? {} : undefined });
      toast(kind === 'test' ? t('admin.testSent', { sent: r.sent, dup: r.duplicates, invalid: r.invalid }) : t('admin.backfillSent', { count: r.published }));
    } catch (e) { toast(e.message, true); } finally { setBusy(''); }
  };

  if (!live || !spark) return <Spinner />;
  const totals = live.totals;
  const hasSpark = spark.cityStats.length > 0;
  const natAvg = hasSpark ? spark.cityStats.reduce((s, c) => s + c.avg_price * c.apartment_count, 0) / spark.cityStats.reduce((s, c) => s + c.apartment_count, 0) : 0;

  return (
    <div className="stack">
      <div className="kpis">
        <div className="kpi"><span>{t('admin.kpiApartments')}</span><strong>{num(totals.total_apartments)}</strong></div>
        <div className="kpi"><span>{t('admin.kpiUsers')}</span><strong>{num(totals.total_users)}</strong></div>
        <div className="kpi"><span>{t('admin.kpiAvgPrice')}</span><strong>{money(totals.avg_price)}</strong></div>
        <div className="kpi"><span>{t('admin.kpiReservations')}</span><strong>{num(totals.total_reservations)}</strong></div>
      </div>

      <div className="two-col">
        <div className="panel"><div className="row spread"><h3>{t('admin.byCity')}</h3><Src kind="sql" /></div>
          <BarList items={live.byCity.slice(0, 10).map((c) => ({ label: cityName(c.city), value: c.apartment_count }))} /></div>
        <div className="panel"><div className="row spread"><h3>{t('admin.reservationsByMonth')}</h3><Src kind="sql" /></div>
          <Columns items={live.reservationsByMonth.map((m) => ({ label: monthLabel(m.month), value: m.reservations_count }))} /></div>
      </div>

      <div className="two-col">
        <div className="panel"><div className="row spread"><h3>{t('admin.avgPriceByCity')}</h3><Src kind="sql" /></div>
          <BarList accent items={[...live.byCity].sort((a, b) => b.avg_price - a.avg_price).slice(0, 10).map((c) => ({ label: cityName(c.city), value: c.avg_price, text: money(c.avg_price) }))} /></div>
        <div className="panel"><div className="row spread"><h3>{t('admin.listingsByMonth')}</h3><Src kind="sql" /></div>
          <Columns items={live.listingsByMonth.map((m) => ({ label: monthLabel(m.month), value: m.listings_count }))} /></div>
      </div>

      <div className="panel"><div className="row spread"><h3>{t('admin.popularLocations')}</h3><Src kind="sql" /></div>
        <div className="table-wrap"><table><thead><tr><th>{t('admin.colNeighborhood')}</th><th>{t('admin.colCity')}</th><th className="num">{t('admin.colListings')}</th><th className="num">{t('admin.colReservations')}</th><th className="num">{t('admin.colViews')}</th></tr></thead>
          <tbody>{live.popularLocations.map((p) => <tr key={p.city + p.neighborhood}><td><strong>{p.neighborhood}</strong></td><td>{cityName(p.city)}</td><td className="num">{p.listings_count}</td><td className="num">{p.reservations_count}</td><td className="num">{num(p.views)}</td></tr>)}</tbody></table></div></div>

      <div className="panel">
        <div className="row spread"><h3>{t('admin.priceByRooms')}</h3><Src kind="sql" /></div>
        <BarList accent items={live.priceByBedrooms.map((b) => ({ label: bedroomsLabel(b.bedrooms), value: b.avg_price, text: `${money(b.avg_price)} (${b.listings_count})` }))} />
      </div>

      <hr style={{ margin: '2rem 0' }} />
      <div className="row spread">
        <div><h2 style={{ margin: 0 }}>{t('admin.pipelineTitle')}</h2>
          <p className="muted" style={{ margin: '.3rem 0 0' }}>{spark.lastRun ? t('admin.lastRun', { date: dateFmt(spark.lastRun.finished_at), time: String(spark.lastRun.finished_at).slice(11, 16), read: spark.lastRun.events_read, valid: spark.lastRun.events_valid, dup: spark.lastRun.events_duplicate, invalid: spark.lastRun.events_invalid }) : t('admin.noRun')}</p></div>
        <div className="row"><button className="btn btn-ghost btn-sm" onClick={load}>{t('common.refresh')}</button></div>
      </div>

      {!hasSpark ? (
        <div className="panel"><h3>{t('admin.noPipelineTitle')}</h3><p className="muted">{t('admin.noPipelineText', { command: 'python spark/process_events.py' })}</p>
          <div className="row"><button className="btn btn-dark btn-sm" disabled={!!busy} onClick={() => run('backfill')}>{t('admin.sendExisting')}</button><button className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => run('test')}>{t('admin.genTest')}</button></div></div>
      ) : (
        <>
          <div className="two-col">
            <div className="panel"><div className="row spread"><h3>{t('admin.sparkAvgByCity')}</h3><Src kind="spark" /></div>
              <BarList accent items={[...spark.cityStats].sort((a, b) => b.avg_price - a.avg_price).slice(0, 10).map((c) => ({ label: cityName(c.city), value: c.avg_price, text: money(c.avg_price) }))} /></div>
            <div className="panel"><div className="row spread"><h3>{t('admin.sparkCountByCity')}</h3><Src kind="spark" /></div>
              <BarList items={spark.cityStats.slice(0, 10).map((c) => ({ label: cityName(c.city), value: c.apartment_count }))} /></div>
          </div>
          <div className="two-col">
            <div className="panel"><div className="row spread"><h3>{t('admin.sparkMonthly')}</h3><Src kind="spark" /></div>
              <Columns items={spark.monthly.map((m) => ({ label: monthLabel(m.month), value: m.listings_count }))} /></div>
            <div className="panel"><div className="row spread"><h3>{t('admin.sparkReservations')}</h3><Src kind="spark" /></div>
              <Columns items={spark.reservations.map((m) => ({ label: monthLabel(m.month), value: m.reservations_count }))} />
              <p className="small muted" style={{ marginBottom: 0 }}>{t('admin.totalValue')} <strong>{money(spark.reservations.reduce((s, r) => s + r.total_value, 0))}</strong> · {t('admin.avgStay')} <strong>{t('admin.nightsN', { count: Math.round(spark.reservations.reduce((s, r) => s + r.avg_nights * r.reservations_count, 0) / Math.max(1, spark.reservations.reduce((s, r) => s + r.reservations_count, 0))) })}</strong></p></div>
          </div>
          <div className="panel"><div className="row spread"><h3>{t('admin.popularityTitle')}</h3><Src kind="spark" /></div>
            <div className="table-wrap"><table><thead><tr><th>#</th><th>{t('admin.colNeighborhood')}</th><th>{t('admin.colCity')}</th><th className="num">{t('admin.colListings')}</th><th className="num">{t('admin.colReservations')}</th><th className="num">{t('admin.colScore')}</th></tr></thead>
              <tbody>{spark.popular.map((p, i) => <tr key={p.city + p.neighborhood}><td>{i + 1}</td><td><strong>{p.neighborhood}</strong></td><td>{cityName(p.city)}</td><td className="num">{p.listings_count}</td><td className="num">{p.reservations_count}</td><td className="num"><strong>{p.popularity_score}</strong></td></tr>)}</tbody></table></div></div>
          <div className="panel"><div className="row spread"><h3>{t('admin.comparisonTitle', { avg: money(natAvg) })}</h3><Src kind="spark" /></div>
            <div className="table-wrap" style={{ maxHeight: 360 }}><table><thead><tr><th>{t('admin.colCity')}</th><th className="num">{t('admin.colRooms')}</th><th className="num">{t('admin.colListings')}</th><th className="num">{t('admin.colAvgPrice')}</th><th className="num">{t('admin.colVsAvg')}</th></tr></thead>
              <tbody>{spark.comparison.map((c) => <tr key={c.city + c.bedrooms}><td>{cityName(c.city)}</td><td className="num">{c.bedrooms === 0 ? t('rooms.studioShort') : c.bedrooms}</td><td className="num">{c.listings_count}</td><td className="num">{money(c.avg_price)}</td><td className={`num ${c.vs_national_pct > 0 ? 'pos' : 'neg'}`}>{c.vs_national_pct > 0 ? '+' : ''}{c.vs_national_pct}%</td></tr>)}</tbody></table></div></div>
          {spark.ml && (
            <div className="panel"><div className="row spread"><h3>{t('admin.mlTitle')}</h3><Src kind="spark" /></div>
              <p className="small muted">{t('admin.mlText', { test: spark.ml.model.n_test, train: spark.ml.model.n_train })}</p>
              <div className="kpis">
                <div className="kpi"><span>{t('admin.mlR2')}</span><strong>{Number(spark.ml.model.r2).toFixed(2)}</strong></div>
                <div className="kpi"><span>{t('admin.mlRmse')}</span><strong>{money(spark.ml.model.rmse)}</strong></div>
                <div className="kpi"><span>{t('admin.mlMae')}</span><strong>{money(spark.ml.model.mae)}</strong></div>
                <div className="kpi"><span>{t('admin.mlBaseline')}</span><strong>{money(spark.ml.model.baseline_rmse)}</strong></div>
              </div>
              <p className="small muted">{t('admin.mlLimit')}</p>
              <h4>{t('admin.mlOutliers')}</h4>
              <div className="table-wrap"><table><thead><tr><th>{t('admin.colListing')}</th><th className="num">{t('admin.colActual')}</th><th className="num">{t('admin.colPredicted')}</th><th className="num">{t('admin.colDiff')}</th></tr></thead>
                <tbody>{spark.ml.outliers.map((o) => <tr key={o.apartment_id}><td>{o.title || `#${o.apartment_id}`}</td><td className="num">{money(o.actual_price)}</td><td className="num">{money(o.predicted_price)}</td><td className={`num ${o.diff_pct > 0 ? 'neg' : 'pos'}`}>{o.diff_pct > 0 ? '+' : ''}{o.diff_pct}%</td></tr>)}</tbody></table></div>
            </div>
          )}
          <div className="panel"><h3>{t('admin.historyTitle')}</h3>
            <div className="table-wrap"><table><thead><tr><th>#</th><th>{t('admin.colFinished')}</th><th className="num">{t('admin.colRead')}</th><th className="num">{t('admin.colValid')}</th><th className="num">{t('admin.colDuplicate')}</th><th className="num">{t('admin.colInvalid')}</th></tr></thead>
              <tbody>{spark.runs.map((r) => <tr key={r.id}><td>{r.id}</td><td>{dateFmt(r.finished_at)} {String(r.finished_at).slice(11, 19)}</td><td className="num">{r.events_read}</td><td className="num">{r.events_valid}</td><td className="num">{r.events_duplicate}</td><td className="num">{r.events_invalid}</td></tr>)}</tbody></table></div>
            <div className="row" style={{ marginTop: '1rem' }}>
              <button className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => run('test')}>{busy === 'test' ? t('admin.sending') : t('admin.genTestLong')}</button>
              <button className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => run('backfill')}>{busy === 'backfill' ? t('admin.sending') : t('admin.republish')}</button>
            </div>
            <p className="small muted" style={{ marginBottom: 0 }}>{t('admin.afterSend', { command: 'python spark/process_events.py' })}</p>
          </div>
        </>
      )}
    </div>
  );
}

function Users() {
  const { t } = useTranslation();
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState(null);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const load = useCallback(() => api('/admin/users', { params: { q, role } }).then((r) => setUsers(r.users)).catch((e) => toast(e.message, true)), [q, role, toast]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const patch = async (u, body, msg) => { try { await api(`/admin/users/${u.id}`, { method: 'PATCH', body }); toast(msg); load(); } catch (e) { toast(e.message, true); } };
  const del = async (u) => {
    if (!window.confirm(t('admin.confirmDeleteUser', { name: u.full_name }))) return;
    try { await api(`/admin/users/${u.id}`, { method: 'DELETE' }); toast(t('admin.userDeleted')); load(); } catch (e) { toast(e.message, true); }
  };

  return (
    <div className="panel">
      <div className="row" style={{ marginBottom: '1rem' }}>
        <input className="input" style={{ flex: '1 1 220px', maxWidth: 320 }} placeholder={t('admin.searchUsers')} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t('admin.searchUsersLabel')} />
        <select className="input" style={{ width: 'auto', flex: '1 1 160px', maxWidth: 220 }} value={role} onChange={(e) => setRole(e.target.value)} aria-label={t('admin.roleFilter')}><option value="">{t('admin.allRoles')}</option>{ROLES.map((k) => <option key={k} value={k}>{roleLabel(k)}</option>)}</select>
      </div>
      {!users ? <Spinner /> : <div className="table-wrap"><table>
        <thead><tr><th>{t('admin.colName')}</th><th>{t('admin.colEmail')}</th><th>{t('admin.colRole')}</th><th>{t('admin.colStatus')}</th><th>{t('admin.colRegistered')}</th><th /></tr></thead>
        <tbody>{users.map((u) => (
          <tr key={u.id}><td><strong>{u.full_name}</strong></td><td>{u.email}</td><td>{roleLabel(u.role)}</td>
            <td><span className={`chip ${u.is_active ? 'approved' : 'rejected'}`}>{u.is_active ? t('admin.active') : t('admin.blocked')}</span></td><td className="small muted">{dateFmt(u.created_at)}</td>
            <td>{u.id !== me.id && <div className="row" style={{ flexWrap: 'nowrap' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => patch(u, { isActive: !u.is_active }, u.is_active ? t('admin.userBlocked') : t('admin.userActivated'))}>{u.is_active ? t('admin.block') : t('admin.activate')}</button>
              <button className="btn btn-danger btn-sm" onClick={() => del(u)}>{t('common.delete')}</button></div>}</td></tr>))}</tbody>
      </table></div>}
    </div>
  );
}

const PERMISSION_KEY = { none: 'admin.permNone', requested: 'admin.permRequested', granted: 'admin.permGranted' };

function SourceLine({ source: s, onChange }) {
  const { t } = useTranslation();
  const options = Object.entries(PERMISSION_KEY).map(([k, key]) => <option key={k} value={k}>{t(key)}</option>);
  return (
    <div className="source-line">
      <a href={s.source_url} target="_blank" rel="noopener noreferrer">{s.source_name} · {s.source_reference}</a>
      <span>{t('admin.checkedOn', { date: dateFmt(s.checked_on) })}</span>
      <label>{t('admin.listingPermission')}
        <select className="input" value={s.listing_permission} onChange={(e) => onChange({ listingPermission: e.target.value })}>{options}</select>
      </label>
      <label>{t('admin.photosPermission')}
        <select className="input" value={s.photos_permission} onChange={(e) => onChange({ photosPermission: e.target.value })}>{options}</select>
      </label>
      <label><input type="checkbox" checked={!!s.details_verified} onChange={(e) => onChange({ detailsVerified: e.target.checked })} /> {t('admin.detailsVerified')}</label>
      <label><input type="checkbox" checked={!!s.availability_confirmed} onChange={(e) => onChange({ availabilityConfirmed: e.target.checked })} /> {t('admin.availabilityConfirmed')}</label>
      {s.unverified_fields && <span>{t('admin.unverified', { fields: s.unverified_fields })}</span>}
    </div>
  );
}

function Listings() {
  const { t } = useTranslation();
  const toast = useToast();
  const [sources, setSources] = useState({});
  const loadSources = useCallback(() => api('/admin/sources').then((r) => setSources(Object.fromEntries(r.sources.map((x) => [x.apartment_id, x])))).catch((e) => toast(e.message, true)), [toast]);
  useEffect(() => { loadSources(); }, [loadSources]);
  const updateSource = async (id, body) => {
    try { await api(`/admin/sources/${id}`, { method: 'PATCH', body }); await loadSources(); toast(t('admin.sourceUpdated')); } catch (e) { toast(e.message, true); }
  };
  const [status, setStatus] = useState('pending');
  const [data, setData] = useState(null);
  const load = useCallback(() => { setData(null); api('/admin/apartments', { params: { status, limit: 100 } }).then(setData).catch((e) => toast(e.message, true)); }, [status, toast]);
  useEffect(() => { load(); }, [load]);
  const decide = async (a, s) => { try { await api(`/admin/apartments/${a.id}/status`, { method: 'PATCH', body: { status: s } }); toast(s === 'approved' ? t('admin.listingApproved') : t('admin.listingRejected')); load(); } catch (e) { toast(e.message, true); } };

  return (
    <div className="panel">
      <div className="row" style={{ marginBottom: '1rem' }}>{[['pending', t('admin.tabPending')], ['approved', t('admin.tabApproved')], ['rejected', t('admin.tabRejected')]].map(([k, l]) => <button key={k} className={`btn btn-sm ${status === k ? 'btn-dark' : 'btn-ghost'}`} onClick={() => setStatus(k)}>{l}</button>)}</div>
      {!data ? <Spinner /> : !data.apartments.length ? <p className="muted">{t('admin.noneForStatus')}</p> : <div className="table-wrap"><table>
        <thead><tr><th>{t('admin.colListing')}</th><th className="num">{t('owner.colPrice')}</th><th>{t('admin.colStatus')}</th><th /></tr></thead>
        <tbody>{data.apartments.map((a) => (
          <tr key={a.id}><td><Link className="mini-apt" to={`/banesat/${a.id}`}><img src={imgUrl(a.cover)} alt="" onError={onImgError} /><div><strong>{a.title.slice(0, 55)}</strong><div className="small muted">{a.neighborhood}, {cityName(a.city)} · #{a.id}</div></div></Link>{sources[a.id] && <SourceLine source={sources[a.id]} onChange={(body) => updateSource(a.id, body)} />}</td>
            <td className="num">{money(a.price_monthly)}</td><td><Chip status={a.status} />{a.is_demo ? <span className="chip demo" style={{ marginLeft: 6 }}>{t('common.demo')}</span> : null}</td>
            <td><div className="row" style={{ flexWrap: 'nowrap' }}>{a.status !== 'approved' && <button className="btn btn-success btn-sm" onClick={() => decide(a, 'approved')}>{t('admin.approve')}</button>}{a.status !== 'rejected' && <button className="btn btn-danger btn-sm" onClick={() => decide(a, 'rejected')}>{t('admin.reject')}</button>}</div></td></tr>))}</tbody>
      </table></div>}
    </div>
  );
}

function Reservations() {
  const { t } = useTranslation();
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const load = useCallback(() => api('/admin/reservations').then((r) => setRows(r.reservations)).catch((e) => toast(e.message, true)), [toast]);
  useEffect(() => { load(); }, [load]);
  const setStatus = async (r, status) => { try { await api(`/admin/reservations/${r.id}/status`, { method: 'PATCH', body: { status } }); toast(t('admin.statusChanged')); load(); } catch (e) { toast(e.message, true); } };
  const del = async (r) => { if (!window.confirm(t('admin.confirmDeleteReservation'))) return; try { await api(`/admin/reservations/${r.id}`, { method: 'DELETE' }); toast(t('admin.reservationDeleted')); load(); } catch (e) { toast(e.message, true); } };

  return (
    <div className="panel">{!rows ? <Spinner /> : <div className="table-wrap"><table>
      <thead><tr><th>#</th><th>{t('admin.colApartment')}</th><th>{t('admin.colRenter')}</th><th>{t('admin.colDates')}</th><th className="num">{t('admin.colTotal')}</th><th>{t('admin.colStatus')}</th><th /></tr></thead>
      <tbody>{rows.map((r) => (
        <tr key={r.id}><td>{r.id}</td><td><strong>{r.apartment_title.slice(0, 38)}</strong><div className="small muted">{cityName(r.city)}</div></td><td>{r.renter_name}<div className="small muted">{r.renter_email}</div></td>
          <td>{dateFmt(r.start_date)} → {dateFmt(r.end_date)}</td><td className="num">{money2(r.total_price)}</td>
          <td><select className="input" style={{ minHeight: 38, padding: '.3rem 2rem .3rem .6rem', width: 'auto' }} value={r.status} onChange={(e) => setStatus(r, e.target.value)} aria-label={t('admin.reservationStatus')}>{['pending', 'accepted', 'rejected', 'cancelled'].map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}</select></td>
          <td><button className="btn btn-danger btn-sm" onClick={() => del(r)}>{t('common.delete')}</button></td></tr>))}</tbody>
    </table></div>}</div>
  );
}

export default function AdminDashboard() {
  const { t } = useTranslation();
  useTitle(t('meta.adminTitle'));
  const [tab, setTab] = useState('analytics');
  const [stats, setStats] = useState(null);
  useEffect(() => { api('/admin/stats').then((r) => setStats(r.stats)).catch(() => {}); }, [tab]);
  const tabs = [['analytics', t('admin.tabAnalytics')], ['listings', `${t('admin.tabListings')}${stats?.pending_apartments ? ` (${stats.pending_apartments})` : ''}`], ['users', t('admin.tabUsers')], ['reservations', t('admin.tabReservations')]];

  return (
    <div className="container dash">
      <div className="dash-head"><div><h1>{t('admin.title')}</h1><p className="muted">{t('admin.subtitle')}</p></div></div>
      <div className="dash-shell has-side">
        <aside className="dash-side"><span className="side-title">{t('admin.manage')}</span><div className="tabs" role="tablist" aria-orientation="vertical">{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div></aside>
        <div className="dash-main">
          {tab === 'analytics' && <Analytics />}
          {tab === 'listings' && <Listings />}
          {tab === 'users' && <Users />}
          {tab === 'reservations' && <Reservations />}
        </div>
      </div>
    </div>
  );
}
