import { useMemo, useState } from 'react';
import { Search, Quote, ListChecks } from 'lucide-react';

export default function RequirementsView({ history, onOpen }) {
  const [q, setQ] = useState('');
  const rows = useMemo(
    () => history.flatMap((h) => (h.analysis.confirmed || []).map((c) => ({ ...c, briefId: h.id, briefTitle: h.title }))),
    [history]
  );
  const filtered = rows.filter((r) => `${r.label} ${r.category} ${r.briefTitle}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="page">
      <section className="intro">
        <h1>Confirmed requirements</h1>
        <p>Every requirement the client has stated, across all your saved briefs, each with its source sentence.</p>
      </section>
      <div className="search-box">
        <Search size={16} />
        <input placeholder="Search requirements…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {filtered.length === 0 ? (
        <section className="empty-state">
          <div className="orb o1 static"><ListChecks size={22} /></div>
          <h3>{rows.length ? 'No matches' : 'No confirmed requirements yet'}</h3>
          <p>{rows.length ? 'Try a different search.' : 'Run an analysis to see requirements here.'}</p>
        </section>
      ) : (
        <ul className="stack">
          {filtered.map((r) => (
            <li key={`${r.briefId}-${r.id}`} className="card evidence">
              <div className="evidence-top">
                <span className="tag green">{r.category}</span>
                <strong>{r.label}</strong>
                <button className="link-btn" onClick={() => onOpen(r.briefId)}>{r.briefTitle}</button>
              </div>
              <blockquote><Quote size={13} /> {r.evidence}</blockquote>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
