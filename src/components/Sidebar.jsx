import { LayoutDashboard, Sparkles, History, ListChecks, Settings, X, ShieldCheck } from 'lucide-react';

const NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'new', label: 'New Analysis', icon: Sparkles },
  { id: 'history', label: 'Previous Briefs', icon: History },
  { id: 'requirements', label: 'Requirements', icon: ListChecks },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ view, onNavigate, historyCount, open, onClose }) {
  return (
    <>
      <div className={`scrim ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`sidebar no-print ${open ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><ShieldCheck size={20} /></div>
          <div>
            <div className="brand-name">BriefReady</div>
            <div className="brand-sub">Evidence-first briefs</div>
          </div>
          <button className="icon-btn mobile-only" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
        </div>

        <nav>
          {NAV.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-item ${view === id ? 'active' : ''}`} onClick={() => onNavigate(id)}>
              <Icon size={18} />
              <span>{label}</span>
              {id === 'history' && historyCount > 0 && <span className="nav-count">{historyCount}</span>}
            </button>
          ))}
        </nav>

        <div className="principle">
          <div className="principle-title">Core principle</div>
          <p>If the client has not confirmed it, the system should not assume it.</p>
        </div>
      </aside>
    </>
  );
}
