import { ArrowRight, ClipboardPaste, ScanSearch, FileCheck2, ShieldCheck, Quote, Gauge } from 'lucide-react';

const STEPS = [
  { icon: ClipboardPaste, title: 'Paste the request', text: 'Drop in any unclear email, chat or call note from a client.' },
  { icon: ScanSearch, title: 'Separate fact from guess', text: 'Confirmed items are linked to the client\'s own words. Everything else is flagged.' },
  { icon: FileCheck2, title: 'Send, edit, export', text: 'Get client questions and an editable brief you can copy or download.' },
];

export default function Overview({ onStart, history, onOpenHistory }) {
  const recent = history.slice(0, 3);
  return (
    <div className="page">
      <section className="hero">
        <div className="hero-glow" />
        <span className="eyebrow"><ShieldCheck size={14} /> Evidence-first project briefs</span>
        <h1>Turn vague ideas into clear, actionable project briefs.</h1>
        <p>BriefReady reads a client's request and shows what is confirmed, what is unclear and what is still undecided, before you quote or start work.</p>
        <button className="btn primary lg" onClick={onStart}>Start a new analysis <ArrowRight size={18} /></button>
      </section>

      <section className="grid-3">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <div className="card feature" key={title}>
            <div className="feature-icon"><Icon size={20} /></div>
            <span className="step-no">0{i + 1}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </section>

      <section className="grid-2">
        <div className="card principle-card">
          <Quote size={20} />
          <h3>No false assumptions</h3>
          <p>If a detail is not in the client's text, it never appears under "Confirmed". It shows up as a missing decision, a question, or "To Be Confirmed" in the brief.</p>
        </div>
        <div className="card principle-card">
          <Gauge size={20} />
          <h3>Priority by impact</h3>
          <p>Missing decisions are ranked High, Medium or Low by how much they can change scope, cost and timeline, with the reason shown.</p>
        </div>
      </section>

      <section className="card">
        <div className="section-head"><h3>Recent briefs</h3></div>
        {recent.length === 0 ? (
          <p className="muted">No briefs yet. Your analyses are saved in this browser only.</p>
        ) : (
          <ul className="recent">
            {recent.map((h) => (
              <li key={h.id}>
                <button onClick={() => onOpenHistory(h.id)}>
                  <strong>{h.title}</strong>
                  <span className="muted small">{new Date(h.createdAt).toLocaleString()}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
