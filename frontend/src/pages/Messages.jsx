import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import { useAuth } from '../auth';
import { dateTimeFmt } from '../format';
import { Spinner, useToast } from '../components/ui';
import { useTitle } from '../useTitle';

export default function Messages() {
  const { t } = useTranslation();
  useTitle(t('meta.messagesTitle'));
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
      <div className="dash-head"><div><h1>{t('messages.title')}</h1><p className="muted">{t('messages.subtitle')}</p></div></div>
      {!convs ? <Spinner /> : !convs.length ? (
        <div className="empty"><h3>{t('messages.noneTitle')}</h3><p className="muted">{user.role === 'renter' ? t('messages.noneRenter') : t('messages.noneOther')}</p>{user.role === 'renter' && <Link to="/banesat" className="btn btn-dark">{t('messages.browse')}</Link>}</div>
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
            {!sel ? <div className="empty" style={{ border: 0, margin: 'auto' }}><p className="muted">{t('messages.pick')}</p></div> : (
              <>
                <div className="thread-head">
                  <button type="button" className="btn btn-ghost btn-sm back-btn" onClick={() => setSel(null)} aria-label={t('messages.backAria')}>{t('messages.back')}</button>
                  <strong>{sel.other_name}</strong>{sel.apartment_id && <Link className="small link-accent" to={`/banesat/${sel.apartment_id}`}>{sel.apartment_title?.slice(0, 40)} →</Link>}
                </div>
                <div className="thread-body" ref={bodyRef}>
                  {thread.map((m) => <div key={m.id} className={`bubble ${m.sender_id === user.id ? 'me' : ''}`}>{m.body}<time>{dateTimeFmt(m.created_at)}</time></div>)}
                </div>
                <form className="thread-form" onSubmit={send}>
                  <input className="input" placeholder={t('messages.placeholder')} value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} required aria-label={t('messages.inputLabel')} />
                  <button className="btn btn-dark" disabled={!text.trim()}>{t('messages.send')}</button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
