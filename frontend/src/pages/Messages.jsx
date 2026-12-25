import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { Spinner, useToast } from '../components/ui';
import { useTitle } from '../useTitle';

const when = (d) => new Date(String(d).replace(' ', 'T')).toLocaleString('sq-AL', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function Messages() {
  useTitle('Mesazhet');
  const { user } = useAuth();
  const toast = useToast();
  const [convs, setConvs] = useState(null);
  const [sel, setSel] = useState(null);
  const [thread, setThread] = useState([]);
  const [text, setText] = useState('');
  const bodyRef = useRef(null);

  const loadConvs = useCallback(() => api('/messages/conversations').then((r) => setConvs(r.conversations)).catch((e) => toast(e.message, true)), [toast]);
  useEffect(() => { loadConvs(); }, [loadConvs]);

  const openThread = useCallback(async (c) => {
    setSel(c);
    const r = await api(`/messages/thread/${c.other_id}`, { params: { apartmentId: c.apartment_id } });
    setThread(r.messages);
    loadConvs();
  }, [loadConvs]);

  useEffect(() => { bodyRef.current?.scrollTo(0, bodyRef.current.scrollHeight); }, [thread]);

  const send = async (e) => {
    e.preventDefault();
    try {
      await api('/messages', { method: 'POST', body: { recipientId: sel.other_id, apartmentId: sel.apartment_id || undefined, body: text } });
      setText('');
      await openThread(sel);
    } catch (err) { toast(err.message, true); }
  };

  return (
    <div className="container dash">
      <div className="dash-head"><div><h1>Mesazhet</h1><p className="muted">Bisedat me pronarët dhe qiramarrësit.</p></div></div>
      {!convs ? <Spinner /> : !convs.length ? (
        <div className="empty"><h3>Nuk keni biseda</h3><p className="muted">{user.role === 'renter' ? 'Hapni një banesë dhe shtypni "Dërgo mesazhin" për të kontaktuar pronarin.' : 'Mesazhet nga qiramarrësit do të shfaqen këtu.'}</p>{user.role === 'renter' && <Link to="/banesat" className="btn btn-dark">Shfleto banesat</Link>}</div>
      ) : (
        <div className={`chat ${sel ? 'has-sel' : ''}`}>
          <div className="conv-list">
            {convs.map((c) => (
              <button key={`${c.other_id}-${c.apartment_id}`} className={`conv ${sel?.other_id === c.other_id && sel?.apartment_id === c.apartment_id ? 'on' : ''}`} onClick={() => openThread(c)}>
                <div className="row spread"><strong>{c.other_name}</strong>{c.unread > 0 && <span className="badge-dot">{c.unread}</span>}</div>
                {c.apartment_title && <div className="small apt-ref">{c.apartment_title.slice(0, 40)}</div>}
                <p>{c.body}</p>
              </button>
            ))}
          </div>
          <div className="thread">
            {!sel ? <div className="empty" style={{ border: 0, margin: 'auto' }}><p className="muted">Zgjidhni një bisedë nga lista.</p></div> : (
              <>
                <div className="thread-head">
                  <button type="button" className="btn btn-ghost btn-sm back-btn" onClick={() => setSel(null)} aria-label="Kthehu te bisedat">← Bisedat</button>
                  <strong>{sel.other_name}</strong>{sel.apartment_id && <Link className="small link-accent" to={`/banesat/${sel.apartment_id}`}>{sel.apartment_title?.slice(0, 40)} →</Link>}
                </div>
                <div className="thread-body" ref={bodyRef}>
                  {thread.map((m) => <div key={m.id} className={`bubble ${m.sender_id === user.id ? 'me' : ''}`}>{m.body}<time>{when(m.created_at)}</time></div>)}
                </div>
                <form className="thread-form" onSubmit={send}>
                  <input className="input" placeholder="Shkruani një mesazh..." value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} required aria-label="Mesazhi" />
                  <button className="btn btn-dark" disabled={!text.trim()}>Dërgo</button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
