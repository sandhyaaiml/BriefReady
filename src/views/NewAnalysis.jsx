import { Loader2, Wand2, Eraser, FileText, ScanSearch, ShieldCheck, MessageCircleQuestion } from 'lucide-react';
import Results from '../components/Results.jsx';
import ModeBanner from '../components/ModeBanner.jsx';
import { SAMPLE_REQUESTS } from '../lib/briefSchema.js';

const MAX = 5000;

export default function NewAnalysis({
  text, setText, onAnalyze, loading, current, onUpdate, notify, baseUrl, onSettings, onClearInput, onSample,
}) {
  const len = text.length;
  return (
    <div className="page">
      <section className="intro">
        <h1>Clarity starts with the right questions.</h1>
        <p>Paste a client's unclear or incomplete project request. BriefReady separates what is confirmed from what is unclear or missing, and drafts the questions to send back.</p>
      </section>

      <ModeBanner mode={current?.analysis?.mode} baseUrl={baseUrl} onSettings={onSettings} />

      <section className="card input-card no-print">
        <label htmlFor="request" className="field-label">Client project request</label>
        <textarea id="request" className="request-input" value={text} maxLength={MAX}
          placeholder={'Paste the client\'s message here…\n\nExample: "I need a website for my business. It should look good and be fast. Want it done soon."'}
          onChange={(e) => setText(e.target.value)} />
        <div className="input-foot">
          <span className={`counter ${len > MAX * 0.9 ? 'warn' : ''}`}>{len.toLocaleString()} / {MAX.toLocaleString()} characters</span>
          <div className="btn-group">
            <div className="sample-menu">
              <button className="btn ghost" onClick={() => onSample(0)}><FileText size={16} /> Example request</button>
            </div>
            <button className="btn ghost" onClick={onClearInput} disabled={!len}><Eraser size={16} /> Clear input</button>
            <button className="btn primary" onClick={onAnalyze} disabled={loading}>
              {loading ? <><Loader2 size={16} className="spin" /> Analyzing…</> : <><Wand2 size={16} /> Analyze request</>}
            </button>
          </div>
        </div>
        <div className="sample-chips">
          <span className="muted small">Try:</span>
          {SAMPLE_REQUESTS.map((s, i) => (
            <button key={s.label} className="chip-btn" onClick={() => onSample(i)}>{s.label}</button>
          ))}
        </div>
      </section>

      {loading && (
        <div className="card skeleton-card" aria-busy="true">
          <div className="skeleton w60" /><div className="skeleton w90" /><div className="skeleton w75" />
          <p className="muted small">Separating confirmed requirements from assumptions…</p>
        </div>
      )}

      {!loading && !current && (
        <section className="empty-state">
          <div className="empty-orbit">
            <div className="orb o1"><ScanSearch size={22} /></div>
            <div className="orb o2"><ShieldCheck size={22} /></div>
            <div className="orb o3"><MessageCircleQuestion size={22} /></div>
          </div>
          <h3>Your analysis will appear here</h3>
          <p>Paste a request above, or load an example, then press <b>Analyze request</b>.</p>
        </section>
      )}

      {!loading && current && (
        <Results analysis={current.analysis} onChange={onUpdate} notify={notify} title={current.title} />
      )}
    </div>
  );
}
