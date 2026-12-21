import { Trash2, FolderOpen, FlaskConical, Server, Inbox } from 'lucide-react';

export default function History({ history, onOpen, onDelete, onStart }) {
  return (
    <div className="page">
      <section className="intro">
        <h1>Previous briefs</h1>
        <p>Saved in this browser only. Open one to keep editing it.</p>
      </section>
      {history.length === 0 ? (
        <section className="empty-state">
          <div className="orb o1 static"><Inbox size={22} /></div>
          <h3>No saved briefs yet</h3>
          <p>Every analysis you run is saved here automatically.</p>
          <button className="btn primary" onClick={onStart}>New analysis</button>
        </section>
      ) : (
        <ul className="history-list">
          {history.map((h) => {
            const a = h.analysis;
            return (
              <li key={h.id} className="card history-item">
                <div>
                  <strong>{h.title}</strong>
                  <div className="muted small">{new Date(h.createdAt).toLocaleString()}</div>
                  <div className="chip-row">
                    <span className="tag green">{a.confirmed?.length || 0} confirmed</span>
                    <span className="tag amber">{a.unclear?.length || 0} unclear</span>
                    <span className="tag red">{a.missing?.length || 0} missing</span>
                    <span className="tag neutral">{a.mode === 'demo' ? <><FlaskConical size={12} /> demo</> : <><Server size={12} /> backend</>}</span>
                  </div>
                </div>
                <div className="btn-group">
                  <button className="btn ghost sm" onClick={() => onOpen(h.id)}><FolderOpen size={14} /> Open</button>
                  <button className="btn ghost sm danger" onClick={() => onDelete(h.id)}><Trash2 size={14} /> Delete</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
