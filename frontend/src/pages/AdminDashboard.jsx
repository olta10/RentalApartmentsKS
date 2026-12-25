import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, imgUrl, onImgError } from '../api';
import { useAuth } from '../auth';
import { dateFmt, money, money2, monthLabel, num, ROLE_LABEL } from '../format';
import { BarList, Chip, Columns, Spinner, useToast } from '../components/ui';
import { useTitle } from '../useTitle';

const Src = ({ kind }) => (kind === 'spark'
  ? <span className="src-tag src-spark" title="Llogaritur nga Apache Spark mbi ngjarjet e Kafka-s">Spark</span>
  : <span className="src-tag src-sql" title="Llogaritur drejtpërdrejt nga MySQL">● MySQL</span>);

function Analytics() {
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
      toast(kind === 'test' ? `U dërguan ${r.sent} ngjarje në Kafka (${r.duplicates} dublikatë, ${r.invalid} të pavlefshme).` : `U publikuan ${r.published} ngjarje në Kafka.`);
    } catch (e) { toast(e.message, true); } finally { setBusy(''); }
  };

  if (!live || !spark) return <Spinner />;
  const t = live.totals;
  const hasSpark = spark.cityStats.length > 0;
  const natAvg = hasSpark ? spark.cityStats.reduce((s, c) => s + c.avg_price * c.apartment_count, 0) / spark.cityStats.reduce((s, c) => s + c.apartment_count, 0) : 0;

  return (
    <div className="stack">
      <div className="kpis">
        <div className="kpi"><span>Banesa gjithsej</span><strong>{num(t.total_apartments)}</strong></div>
        <div className="kpi"><span>Përdorues të regjistruar</span><strong>{num(t.total_users)}</strong></div>
        <div className="kpi"><span>Çmimi mesatar</span><strong>{money(t.avg_price)}</strong></div>
        <div className="kpi"><span>Rezervime gjithsej</span><strong>{num(t.total_reservations)}</strong></div>
      </div>

      <div className="two-col">
        <div className="panel"><div className="row spread"><h3>Banesa sipas qytetit</h3><Src kind="sql" /></div>
          <BarList items={live.byCity.slice(0, 10).map((c) => ({ label: c.city, value: c.apartment_count }))} /></div>
        <div className="panel"><div className="row spread"><h3>Rezervime sipas muajit</h3><Src kind="sql" /></div>
          <Columns items={live.reservationsByMonth.map((m) => ({ label: monthLabel(m.month), value: m.reservations_count }))} /></div>
      </div>

      <div className="two-col">
        <div className="panel"><div className="row spread"><h3>Çmimi mesatar sipas qytetit</h3><Src kind="sql" /></div>
          <BarList accent items={[...live.byCity].sort((a, b) => b.avg_price - a.avg_price).slice(0, 10).map((c) => ({ label: c.city, value: c.avg_price, text: money(c.avg_price) }))} /></div>
        <div className="panel"><div className="row spread"><h3>Njoftime të reja sipas muajit</h3><Src kind="sql" /></div>
          <Columns items={live.listingsByMonth.map((m) => ({ label: monthLabel(m.month), value: m.listings_count }))} /></div>
      </div>

      <div className="panel"><div className="row spread"><h3>Lokacionet më të popullarizuara</h3><Src kind="sql" /></div>
        <div className="table-wrap"><table><thead><tr><th>Lagjja</th><th>Qyteti</th><th className="num">Njoftime</th><th className="num">Rezervime</th><th className="num">Shikime</th></tr></thead>
          <tbody>{live.popularLocations.map((p) => <tr key={p.city + p.neighborhood}><td><strong>{p.neighborhood}</strong></td><td>{p.city}</td><td className="num">{p.listings_count}</td><td className="num">{p.reservations_count}</td><td className="num">{num(p.views)}</td></tr>)}</tbody></table></div></div>

      <div className="panel">
        <div className="row spread"><h3>Krahasimi i çmimeve sipas dhomave</h3><Src kind="sql" /></div>
        <BarList accent items={live.priceByBedrooms.map((b) => ({ label: b.bedrooms === 0 ? 'Studio' : `${b.bedrooms} dhoma`, value: b.avg_price, text: `${money(b.avg_price)} (${b.listings_count})` }))} />
      </div>

      <hr style={{ margin: '2rem 0' }} />
      <div className="row spread">
        <div><h2 style={{ margin: 0 }}>Rezultatet e Kafka → Spark</h2>
          <p className="muted" style={{ margin: '.3rem 0 0' }}>{spark.lastRun ? <>Përpunimi i fundit: {dateFmt(spark.lastRun.finished_at)} {String(spark.lastRun.finished_at).slice(11, 16)} · {spark.lastRun.events_read} ngjarje të lexuara, <strong>{spark.lastRun.events_valid}</strong> të vlefshme, {spark.lastRun.events_duplicate} dublikatë, {spark.lastRun.events_invalid} të pavlefshme.</> : 'Spark ende nuk ka përpunuar ngjarje.'}</p></div>
        <div className="row"><button className="btn btn-ghost btn-sm" onClick={load}>↻ Rifresko</button></div>
      </div>

      {!hasSpark ? (
        <div className="panel"><h3>Pipeline nuk ka prodhuar rezultate ende</h3><p className="muted">Hapat: (1) dërgoni ngjarjet në Kafka, (2) ekzekutoni punën Spark: <code>python spark/process_events.py</code>, (3) rifreskoni këtë faqe. Shihni README për detaje.</p>
          <div className="row"><button className="btn btn-dark btn-sm" disabled={!!busy} onClick={() => run('backfill')}>Dërgo të dhënat ekzistuese në Kafka</button><button className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => run('test')}>Gjenero ngjarje test</button></div></div>
      ) : (
        <>
          <div className="two-col">
            <div className="panel"><div className="row spread"><h3>Mesatarja e çmimit sipas qytetit</h3><Src kind="spark" /></div>
              <BarList accent items={[...spark.cityStats].sort((a, b) => b.avg_price - a.avg_price).slice(0, 10).map((c) => ({ label: c.city, value: c.avg_price, text: money(c.avg_price) }))} /></div>
            <div className="panel"><div className="row spread"><h3>Numri i banesave sipas qytetit</h3><Src kind="spark" /></div>
              <BarList items={spark.cityStats.slice(0, 10).map((c) => ({ label: c.city, value: c.apartment_count }))} /></div>
          </div>
          <div className="two-col">
            <div className="panel"><div className="row spread"><h3>Statistika mujore të njoftimeve</h3><Src kind="spark" /></div>
              <Columns items={spark.monthly.map((m) => ({ label: monthLabel(m.month), value: m.listings_count }))} /></div>
            <div className="panel"><div className="row spread"><h3>Statistika e rezervimeve</h3><Src kind="spark" /></div>
              <Columns items={spark.reservations.map((m) => ({ label: monthLabel(m.month), value: m.reservations_count }))} />
              <p className="small muted" style={{ marginBottom: 0 }}>Vlera totale: <strong>{money(spark.reservations.reduce((s, r) => s + r.total_value, 0))}</strong> · Qëndrimi mesatar: <strong>{Math.round(spark.reservations.reduce((s, r) => s + r.avg_nights * r.reservations_count, 0) / Math.max(1, spark.reservations.reduce((s, r) => s + r.reservations_count, 0)))} netë</strong></p></div>
          </div>
          <div className="panel"><div className="row spread"><h3>Lokacionet më të popullarizuara (pikët e popullaritetit)</h3><Src kind="spark" /></div>
            <div className="table-wrap"><table><thead><tr><th>#</th><th>Lagjja</th><th>Qyteti</th><th className="num">Njoftime</th><th className="num">Rezervime</th><th className="num">Pikë</th></tr></thead>
              <tbody>{spark.popular.map((p, i) => <tr key={p.city + p.neighborhood}><td>{i + 1}</td><td><strong>{p.neighborhood}</strong></td><td>{p.city}</td><td className="num">{p.listings_count}</td><td className="num">{p.reservations_count}</td><td className="num"><strong>{p.popularity_score}</strong></td></tr>)}</tbody></table></div></div>
          <div className="panel"><div className="row spread"><h3>Krahasimi i çmimeve: qytet × dhoma vs. mesatarja kombëtare ({money(natAvg)})</h3><Src kind="spark" /></div>
            <div className="table-wrap" style={{ maxHeight: 360 }}><table><thead><tr><th>Qyteti</th><th className="num">Dhoma</th><th className="num">Njoftime</th><th className="num">Çmimi mesatar</th><th className="num">Kundrejt mesatares</th></tr></thead>
              <tbody>{spark.comparison.map((c) => <tr key={c.city + c.bedrooms}><td>{c.city}</td><td className="num">{c.bedrooms === 0 ? 'Studio' : c.bedrooms}</td><td className="num">{c.listings_count}</td><td className="num">{money(c.avg_price)}</td><td className={`num ${c.vs_national_pct > 0 ? 'pos' : 'neg'}`}>{c.vs_national_pct > 0 ? '+' : ''}{c.vs_national_pct}%</td></tr>)}</tbody></table></div></div>
          {spark.ml && (
            <div className="panel"><div className="row spread"><h3>Modeli i parashikimit të çmimit (Spark MLlib)</h3><Src kind="spark" /></div>
              <p className="small muted">Regresion linear shumëfish që parashikon qiranë mujore nga sipërfaqja, numri i dhomave, qyteti dhe lloji. Vlerësohet në {spark.ml.model.n_test} njoftime që nuk u përdorën gjatë trajnimit ({spark.ml.model.n_train} për trajnim).</p>
              <div className="kpis">
                <div className="kpi"><span>R² (test)</span><strong>{Number(spark.ml.model.r2).toFixed(2)}</strong></div>
                <div className="kpi"><span>Gabimi mesatar (RMSE)</span><strong>{money(spark.ml.model.rmse)}</strong></div>
                <div className="kpi"><span>Gabimi mesatar absolut</span><strong>{money(spark.ml.model.mae)}</strong></div>
                <div className="kpi"><span>Krahasim: duke marrë mesataren</span><strong>{money(spark.ml.model.baseline_rmse)}</strong></div>
              </div>
              <p className="small muted">Kufizim: me pak njoftime, vlerësimi në test është i paqëndrueshëm; modeli nuk njeh veçori si kati, pamja apo gjendja e banesës.</p>
              <h4>Njoftimet me çmimin më larg vlerës së pritur</h4>
              <div className="table-wrap"><table><thead><tr><th>Njoftimi</th><th className="num">Çmimi real</th><th className="num">Parashikimi</th><th className="num">Dallimi</th></tr></thead>
                <tbody>{spark.ml.outliers.map((o) => <tr key={o.apartment_id}><td>{o.title || `#${o.apartment_id}`}</td><td className="num">{money(o.actual_price)}</td><td className="num">{money(o.predicted_price)}</td><td className={`num ${o.diff_pct > 0 ? 'neg' : 'pos'}`}>{o.diff_pct > 0 ? '+' : ''}{o.diff_pct}%</td></tr>)}</tbody></table></div>
            </div>
          )}
          <div className="panel"><h3>Historiku i përpunimeve & verifikimi i pipeline-it</h3>
            <div className="table-wrap"><table><thead><tr><th>#</th><th>Përfundoi</th><th className="num">Lexuar</th><th className="num">Të vlefshme</th><th className="num">Dublikatë</th><th className="num">Të pavlefshme</th></tr></thead>
              <tbody>{spark.runs.map((r) => <tr key={r.id}><td>{r.id}</td><td>{dateFmt(r.finished_at)} {String(r.finished_at).slice(11, 19)}</td><td className="num">{r.events_read}</td><td className="num">{r.events_valid}</td><td className="num">{r.events_duplicate}</td><td className="num">{r.events_invalid}</td></tr>)}</tbody></table></div>
            <div className="row" style={{ marginTop: '1rem' }}>
              <button className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => run('test')}>{busy === 'test' ? 'Duke dërguar...' : 'Gjenero ngjarje test (valide + dublikatë + të pavlefshme)'}</button>
              <button className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => run('backfill')}>{busy === 'backfill' ? 'Duke dërguar...' : 'Ripublikoj të dhënat ekzistuese në Kafka'}</button>
            </div>
            <p className="small muted" style={{ marginBottom: 0 }}>Pas dërgimit, ekzekutoni <code>python spark/process_events.py</code> dhe rifreskoni: numrat e dublikatëve/të pavlefshmeve duhet të rriten.</p>
          </div>
        </>
      )}
    </div>
  );
}

function Users() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState(null);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const load = useCallback(() => api('/admin/users', { params: { q, role } }).then((r) => setUsers(r.users)).catch((e) => toast(e.message, true)), [q, role, toast]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const patch = async (u, body, msg) => { try { await api(`/admin/users/${u.id}`, { method: 'PATCH', body }); toast(msg); load(); } catch (e) { toast(e.message, true); } };
  const del = async (u) => {
    if (!window.confirm(`Të fshihet përdoruesi ${u.full_name}? Njoftimet dhe rezervimet e tij do të fshihen.`)) return;
    try { await api(`/admin/users/${u.id}`, { method: 'DELETE' }); toast('Përdoruesi u fshi.'); load(); } catch (e) { toast(e.message, true); }
  };

  return (
    <div className="panel">
      <div className="row" style={{ marginBottom: '1rem' }}>
        <input className="input" style={{ flex: '1 1 220px', maxWidth: 320 }} placeholder="Kërko emër ose email..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Kërko përdorues" />
        <select className="input" style={{ width: 'auto', flex: '1 1 160px', maxWidth: 220 }} value={role} onChange={(e) => setRole(e.target.value)} aria-label="Roli"><option value="">Të gjithë rolet</option>{Object.entries(ROLE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </div>
      {!users ? <Spinner /> : <div className="table-wrap"><table>
        <thead><tr><th>Emri</th><th>Email</th><th>Roli</th><th>Statusi</th><th>Regjistruar</th><th /></tr></thead>
        <tbody>{users.map((u) => (
          <tr key={u.id}><td><strong>{u.full_name}</strong></td><td>{u.email}</td><td>{ROLE_LABEL[u.role]}</td>
            <td><span className={`chip ${u.is_active ? 'approved' : 'rejected'}`}>{u.is_active ? 'Aktiv' : 'I bllokuar'}</span></td><td className="small muted">{dateFmt(u.created_at)}</td>
            <td>{u.id !== me.id && <div className="row" style={{ flexWrap: 'nowrap' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => patch(u, { isActive: !u.is_active }, u.is_active ? 'Përdoruesi u bllokua.' : 'Përdoruesi u aktivizua.')}>{u.is_active ? 'Blloko' : 'Aktivizo'}</button>
              <button className="btn btn-danger btn-sm" onClick={() => del(u)}>Fshij</button></div>}</td></tr>))}</tbody>
      </table></div>}
    </div>
  );
}

const PERMISSION_LABEL = { none: 'Asnjë kërkesë', requested: 'E kërkuar', granted: 'E dhënë' };

function SourceLine({ source: s, onChange }) {
  return (
    <div className="source-line">
      <a href={s.source_url} target="_blank" rel="noopener noreferrer">{s.source_name} · {s.source_reference}</a>
      <span>kontrolluar më {dateFmt(s.checked_on)}</span>
      <label>Leja për publikim
        <select className="input" value={s.listing_permission} onChange={(e) => onChange({ listingPermission: e.target.value })}>{Object.entries(PERMISSION_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </label>
      <label>Leja për fotografi
        <select className="input" value={s.photos_permission} onChange={(e) => onChange({ photosPermission: e.target.value })}>{Object.entries(PERMISSION_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </label>
      <label><input type="checkbox" checked={!!s.details_verified} onChange={(e) => onChange({ detailsVerified: e.target.checked })} /> Detajet e verifikuara</label>
      <label><input type="checkbox" checked={!!s.availability_confirmed} onChange={(e) => onChange({ availabilityConfirmed: e.target.checked })} /> Disponueshmëria e konfirmuar</label>
      {s.unverified_fields && <span>Pa verifikuar: {s.unverified_fields}</span>}
    </div>
  );
}

function Listings() {
  const toast = useToast();
  const [sources, setSources] = useState({});
  const loadSources = useCallback(() => api('/admin/sources').then((r) => setSources(Object.fromEntries(r.sources.map((x) => [x.apartment_id, x])))).catch((e) => toast(e.message, true)), [toast]);
  useEffect(() => { loadSources(); }, [loadSources]);
  const updateSource = async (id, body) => {
    try { await api(`/admin/sources/${id}`, { method: 'PATCH', body }); await loadSources(); toast('Burimi u përditësua.'); } catch (e) { toast(e.message, true); }
  };
  const [status, setStatus] = useState('pending');
  const [data, setData] = useState(null);
  const load = useCallback(() => { setData(null); api('/admin/apartments', { params: { status, limit: 100 } }).then(setData).catch((e) => toast(e.message, true)); }, [status, toast]);
  useEffect(() => { load(); }, [load]);
  const decide = async (a, s) => { try { await api(`/admin/apartments/${a.id}/status`, { method: 'PATCH', body: { status: s } }); toast(s === 'approved' ? 'Njoftimi u aprovua.' : 'Njoftimi u refuzua.'); load(); } catch (e) { toast(e.message, true); } };

  return (
    <div className="panel">
      <div className="row" style={{ marginBottom: '1rem' }}>{[['pending', 'Në pritje'], ['approved', 'Të aprovuara'], ['rejected', 'Të refuzuara']].map(([k, l]) => <button key={k} className={`btn btn-sm ${status === k ? 'btn-dark' : 'btn-ghost'}`} onClick={() => setStatus(k)}>{l}</button>)}</div>
      {!data ? <Spinner /> : !data.apartments.length ? <p className="muted">Nuk ka njoftime me këtë status.</p> : <div className="table-wrap"><table>
        <thead><tr><th>Njoftimi</th><th className="num">Çmimi</th><th>Statusi</th><th /></tr></thead>
        <tbody>{data.apartments.map((a) => (
          <tr key={a.id}><td><Link className="mini-apt" to={`/banesat/${a.id}`}><img src={imgUrl(a.cover)} alt="" onError={onImgError} /><div><strong>{a.title.slice(0, 55)}</strong><div className="small muted">{a.neighborhood}, {a.city} · #{a.id}</div></div></Link>{sources[a.id] && <SourceLine source={sources[a.id]} onChange={(body) => updateSource(a.id, body)} />}</td>
            <td className="num">{money(a.price_monthly)}</td><td><Chip status={a.status} />{a.is_demo ? <span className="chip demo" style={{ marginLeft: 6 }}>Demo</span> : null}</td>
            <td><div className="row" style={{ flexWrap: 'nowrap' }}>{a.status !== 'approved' && <button className="btn btn-success btn-sm" onClick={() => decide(a, 'approved')}>Apovo</button>}{a.status !== 'rejected' && <button className="btn btn-danger btn-sm" onClick={() => decide(a, 'rejected')}>Refuzo</button>}</div></td></tr>))}</tbody>
      </table></div>}
    </div>
  );
}

function Reservations() {
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const load = useCallback(() => api('/admin/reservations').then((r) => setRows(r.reservations)).catch((e) => toast(e.message, true)), [toast]);
  useEffect(() => { load(); }, [load]);
  const setStatus = async (r, status) => { try { await api(`/admin/reservations/${r.id}/status`, { method: 'PATCH', body: { status } }); toast('Statusi u ndryshua.'); load(); } catch (e) { toast(e.message, true); } };
  const del = async (r) => { if (!window.confirm('Të fshihet ky rezervim?')) return; try { await api(`/admin/reservations/${r.id}`, { method: 'DELETE' }); toast('Rezervimi u fshi.'); load(); } catch (e) { toast(e.message, true); } };

  return (
    <div className="panel">{!rows ? <Spinner /> : <div className="table-wrap"><table>
      <thead><tr><th>#</th><th>Banesa</th><th>Qiramarrësi</th><th>Datat</th><th className="num">Totali</th><th>Statusi</th><th /></tr></thead>
      <tbody>{rows.map((r) => (
        <tr key={r.id}><td>{r.id}</td><td><strong>{r.apartment_title.slice(0, 38)}</strong><div className="small muted">{r.city}</div></td><td>{r.renter_name}<div className="small muted">{r.renter_email}</div></td>
          <td>{dateFmt(r.start_date)} → {dateFmt(r.end_date)}</td><td className="num">{money2(r.total_price)}</td>
          <td><select className="input" style={{ minHeight: 38, padding: '.3rem 2rem .3rem .6rem', width: 'auto' }} value={r.status} onChange={(e) => setStatus(r, e.target.value)} aria-label="Statusi i rezervimit">{['pending', 'accepted', 'rejected', 'cancelled'].map((s) => <option key={s} value={s}>{{ pending: 'Në pritje', accepted: 'Pranuar', rejected: 'Refuzuar', cancelled: 'Anuluar' }[s]}</option>)}</select></td>
          <td><button className="btn btn-danger btn-sm" onClick={() => del(r)}>Fshij</button></td></tr>))}</tbody>
    </table></div>}</div>
  );
}

export default function AdminDashboard() {
  useTitle('Paneli i administratorit');
  const [tab, setTab] = useState('analytics');
  const [stats, setStats] = useState(null);
  useEffect(() => { api('/admin/stats').then((r) => setStats(r.stats)).catch(() => {}); }, [tab]);
  const tabs = [['analytics', 'Analitika'], ['listings', `Njoftimet${stats?.pending_apartments ? ` (${stats.pending_apartments})` : ''}`], ['users', 'Përdoruesit'], ['reservations', 'Rezervimet']];

  return (
    <div className="container dash">
      <div className="dash-head"><div><h1>Paneli i administratorit</h1><p className="muted">Menaxhimi i platformës, moderimi dhe analitika.</p></div></div>
      <div className="dash-shell has-side">
        <aside className="dash-side"><span className="side-title">Menaxhimi</span><div className="tabs" role="tablist" aria-orientation="vertical">{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div></aside>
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
