import { useState } from 'react';
import {
  CheckCircle2, HelpCircle, AlertTriangle, MessageCircleQuestion, ClipboardList, Quote, Copy, Plus, Trash2, BadgeCheck, Scan,
} from 'lucide-react';
import SectionCard from './SectionCard.jsx';
import Highlight from './Highlight.jsx';
import AutoTextarea from './AutoTextarea.jsx';
import BriefEditor from './BriefEditor.jsx';
import { copyText, questionsToText } from '../lib/exporter.js';
import { uid } from '../lib/id.js';

export default function Results({ analysis, onChange, notify, title }) {
  const [newItem, setNewItem] = useState('');
  const { confirmed = [], unclear = [], missing = [], ambiguous = [], questions = [], deliverables = [] } = analysis;
  const high = missing.filter((m) => m.priority === 'High').length;
  const doneCount = deliverables.filter((d) => d.done).length;

  const setDeliverables = (fn) => onChange((a) => ({ ...a, deliverables: fn(a.deliverables || []) }));
  const addItem = () => {
    const t = newItem.trim();
    if (!t) return;
    setDeliverables((list) => [...list, { id: uid('d'), text: t, status: 'to-confirm', done: false }]);
    setNewItem('');
  };

  const copyQuestions = async () => {
    const ok = await copyText(questionsToText(questions));
    notify(ok ? 'success' : 'error', ok ? 'Questions copied to clipboard' : 'Could not copy. Select the text manually.');
  };

  return (
    <div className="results">
      <div className="summary-strip no-print">
        <div className="stat"><b>{confirmed.length}</b><span>Confirmed</span></div>
        <div className="stat"><b>{unclear.length}</b><span>Unclear</span></div>
        <div className="stat"><b>{missing.length}</b><span>Missing decisions</span></div>
        <div className="stat"><b>{high}</b><span>High priority</span></div>
        <div className="stat"><b>{questions.length}</b><span>Client questions</span></div>
      </div>

      {/* A. Confirmed */}
      <SectionCard letter="A" title="Confirmed Requirements" subtitle="Only what the client literally wrote. Each item links to its source sentence."
        icon={CheckCircle2} tone="green" count={confirmed.length}>
        {confirmed.length === 0 ? (
          <p className="muted">Nothing in this request is specific enough to confirm. See the sections below for what to ask.</p>
        ) : (
          <ul className="evidence-list">
            {confirmed.map((c) => (
              <li key={c.id} className="evidence">
                <div className="evidence-top">
                  <span className="tag green">{c.category}</span>
                  <strong>{c.label}</strong>
                  <span className="evidence-badge" title="Linked to the client's own words"><BadgeCheck size={14} /> Source quoted</span>
                </div>
                <blockquote><Quote size={13} /> <Highlight text={c.evidence} match={c.match} /></blockquote>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {/* B. Unclear */}
      <SectionCard letter="B" title="Unclear Requirements" subtitle="Statements that cannot be built or tested as written."
        icon={HelpCircle} tone="amber" count={unclear.length}>
        {unclear.length === 0 ? <p className="muted">No unclear statements found.</p> : (
          <ul className="stack">
            {unclear.map((u) => (
              <li key={u.id} className="item-card">
                <blockquote className="plain"><Quote size={13} /> {u.statement}</blockquote>
                <p><b>Why it is unclear:</b> {u.why}</p>
                <p><b>Needs clarification:</b></p>
                <ul className="bullets">{u.needs.map((n, i) => <li key={i}>{n}</li>)}</ul>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {/* C. Missing */}
      <SectionCard letter="C" title="Missing Decisions" subtitle="Ranked by likely impact on scope, cost and timeline."
        icon={AlertTriangle} tone="red" count={missing.length}>
        {missing.length === 0 ? <p className="muted">No missing decisions detected.</p> : (
          <ul className="stack">
            {missing.map((m) => (
              <li key={m.id} className="item-card row-card">
                <span className={`priority ${m.priority.toLowerCase()}`}>{m.priority}</span>
                <div>
                  <strong>{m.topic}</strong>
                  <p className="muted">{m.reason}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {/* D. Ambiguity */}
      <SectionCard letter="D" title="Ambiguity Detection" subtitle="Words that sound like requirements but cannot be measured."
        icon={Scan} tone="violet" count={ambiguous.length}>
        {ambiguous.length === 0 ? <p className="muted">No ambiguous terms detected.</p> : (
          <ul className="stack">
            {ambiguous.map((a) => (
              <li key={a.id} className="item-card">
                <div className="chip-row"><span className="chip">{a.matched}</span><span className="muted small">flagged as: {a.term}</span></div>
                <p>{a.why}</p>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {/* E. Questions */}
      <SectionCard letter="E" title="Client Questions" subtitle="Ready to send. Ordered by the priority of the missing decision."
        icon={MessageCircleQuestion} tone="blue" count={questions.length}
        actions={questions.length > 0 && <button className="btn ghost sm" onClick={copyQuestions}><Copy size={14} /> Copy all</button>}>
        {questions.length === 0 ? <p className="muted">No questions needed.</p> : (
          <ol className="questions">
            {questions.map((q) => (
              <li key={q.id}>
                <AutoTextarea className="inline-edit" value={q.question}
                  onChange={(e) => onChange((a) => ({ ...a, questions: a.questions.map((x) => (x.id === q.id ? { ...x, question: e.target.value } : x)) }))} />
                <span className="muted small">Regarding: {q.topic}</span>
              </li>
            ))}
          </ol>
        )}
      </SectionCard>

      {/* F. Deliverables */}
      <SectionCard letter="F" title="Deliverables Checklist" subtitle="Tick items, edit the wording, or add your own."
        icon={ClipboardList} tone="blue" count={`${doneCount}/${deliverables.length}`}>
        <ul className="checklist">
          {deliverables.map((d) => (
            <li key={d.id} className={d.done ? 'done' : ''}>
              <input type="checkbox" checked={d.done} aria-label="Mark done"
                onChange={() => setDeliverables((l) => l.map((x) => (x.id === d.id ? { ...x, done: !x.done } : x)))} />
              <input className="inline-edit line" value={d.text}
                onChange={(e) => setDeliverables((l) => l.map((x) => (x.id === d.id ? { ...x, text: e.target.value } : x)))} />
              <span className={`tag ${d.status === 'confirmed' ? 'green' : 'amber'}`}>{d.status === 'confirmed' ? 'Client stated' : 'To confirm'}</span>
              <button className="icon-btn" aria-label="Remove item" onClick={() => setDeliverables((l) => l.filter((x) => x.id !== d.id))}><Trash2 size={15} /></button>
            </li>
          ))}
        </ul>
        <div className="add-row no-print">
          <input value={newItem} placeholder="Add a deliverable…" onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addItem()} />
          <button className="btn ghost sm" onClick={addItem}><Plus size={14} /> Add</button>
        </div>
      </SectionCard>

      {/* G. Brief */}
      <BriefEditor analysis={analysis} onChange={onChange} notify={notify} title={title} />
    </div>
  );
}
