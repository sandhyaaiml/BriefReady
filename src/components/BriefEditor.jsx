import { FileText, Copy, Download, Printer, RotateCcw } from 'lucide-react';
import SectionCard from './SectionCard.jsx';
import AutoTextarea from './AutoTextarea.jsx';
import { BRIEF_SECTIONS, TBC } from '../lib/briefSchema.js';
import { briefToMarkdown, copyText, downloadFile, slug } from '../lib/exporter.js';

export default function BriefEditor({ analysis, onChange, notify, title }) {
  const brief = analysis.brief || {};
  const tbcCount = BRIEF_SECTIONS.filter((s) => (brief[s.key] || '').includes(TBC)).length;

  const setField = (key, value) => onChange((a) => ({ ...a, brief: { ...a.brief, [key]: value } }));

  const copy = async () => {
    const ok = await copyText(briefToMarkdown(analysis, title));
    notify(ok ? 'success' : 'error', ok ? 'Brief copied to clipboard' : 'Could not copy. Select the text manually.');
  };
  const download = () => {
    downloadFile(`${slug(title)}-brief.md`, briefToMarkdown(analysis, title));
    notify('success', 'Brief downloaded as Markdown');
  };
  const reset = () => {
    if (!analysis.briefOriginal) return;
    onChange((a) => ({ ...a, brief: { ...a.briefOriginal } }));
    notify('info', 'Brief reset to the generated version');
  };

  return (
    <SectionCard id="print-brief" letter="G" title="Project Brief" subtitle={`Editable. ${tbcCount} section(s) still contain "${TBC}".`}
      icon={FileText} tone="navy"
      actions={
        <div className="btn-group">
          <button className="btn ghost sm" onClick={reset}><RotateCcw size={14} /> Reset</button>
          <button className="btn ghost sm" onClick={() => window.print()}><Printer size={14} /> Print / PDF</button>
          <button className="btn ghost sm" onClick={download}><Download size={14} /> .md</button>
          <button className="btn primary sm" onClick={copy}><Copy size={14} /> Copy brief</button>
        </div>
      }>
      <div className="brief-grid">
        {BRIEF_SECTIONS.map((s) => (
          <div key={s.key} className="brief-block">
            <label htmlFor={`brief-${s.key}`}>{s.title}</label>
            <AutoTextarea id={`brief-${s.key}`} className="brief-input" value={brief[s.key] || ''}
              onChange={(e) => setField(s.key, e.target.value)} />
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
