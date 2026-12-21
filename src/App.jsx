import { useCallback, useState } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import Toasts from './components/Toasts.jsx';
import Overview from './views/Overview.jsx';
import NewAnalysis from './views/NewAnalysis.jsx';
import History from './views/History.jsx';
import RequirementsView from './views/RequirementsView.jsx';
import SettingsView from './views/SettingsView.jsx';
import useLocalStorage from './hooks/useLocalStorage.js';
import { analyzeRequest } from './lib/api.js';
import { SAMPLE_REQUESTS } from './lib/briefSchema.js';
import { uid } from './lib/id.js';

function makeTitle(text, analysis) {
  const platform = analysis.confirmed?.find((c) => c.category === 'Platform');
  const base = platform ? platform.label.replace('Platform: ', '') : text.trim().replace(/\s+/g, ' ').slice(0, 40);
  return `${base} brief`;
}

export default function App() {
  const [view, setView] = useState('overview');
  const [menuOpen, setMenuOpen] = useState(false);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [current, setCurrent] = useState(null);
  const [history, setHistory] = useLocalStorage('briefready.history', []);
  const [settings, setSettings] = useLocalStorage('briefready.settings', { baseUrl: '', demoOnly: false });
  // Backend URL: Settings value wins, else VITE_API_URL from the build environment.
  const baseUrl = settings.demoOnly ? '' : (settings.baseUrl || import.meta.env.VITE_API_URL || '');
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const notify = useCallback((type, message) => {
    const id = uid('t');
    setToasts((t) => [...t, { id, type, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const go = (v) => { setView(v); setMenuOpen(false); window.scrollTo({ top: 0 }); };

  const analyze = async () => {
    if (text.trim().length < 15) {
      notify('error', 'Please paste a longer request (at least 15 characters).');
      return;
    }
    setLoading(true);
    try {
      let result;
      try {
        result = await analyzeRequest(text, { baseUrl });
      } catch (e) {
        if (!baseUrl) throw e;
        notify('error', `Backend unavailable (${e.message}). Showing the demo analysis instead.`);
        result = await analyzeRequest(text, { baseUrl: '' });
      }
      const analysis = { ...result, original: text, briefOriginal: { ...result.brief } };
      const entry = { id: uid('b'), createdAt: Date.now(), title: makeTitle(text, analysis), analysis };
      setCurrent(entry);
      setHistory((h) => [entry, ...h].slice(0, 50));
      notify('success', 'Brief generated. Review the sections below.');
    } catch (e) {
      notify('error', e.message || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const updateAnalysis = (fn) => {
    if (!current) return;
    const next = { ...current, analysis: fn(current.analysis) };
    setCurrent(next);
    setHistory((h) => h.map((x) => (x.id === next.id ? next : x)));
  };

  const openHistory = (id) => {
    const entry = history.find((h) => h.id === id);
    if (!entry) return;
    setCurrent(entry);
    setText(entry.analysis.original || '');
    go('new');
  };

  const deleteHistory = (id) => {
    setHistory((h) => h.filter((x) => x.id !== id));
    if (current?.id === id) setCurrent(null);
    notify('info', 'Brief deleted');
  };

  const clearAll = () => {
    if (!window.confirm('Delete all saved briefs? This cannot be undone.')) return;
    setHistory([]);
    setCurrent(null);
    notify('info', 'All saved briefs deleted');
  };

  const loadSample = (i) => {
    setText(SAMPLE_REQUESTS[i].text);
    notify('info', `Loaded example: ${SAMPLE_REQUESTS[i].label}`);
  };

  const clearInput = () => {
    setText('');
    notify('info', 'Input cleared');
  };

  return (
    <div className="app">
      <Sidebar view={view} onNavigate={go} historyCount={history.length} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main className="main">
        <div className="topbar no-print">
          <button className="icon-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <span className="brand-name">BriefReady</span>
        </div>

        {view === 'overview' && <Overview onStart={() => go('new')} history={history} onOpenHistory={openHistory} />}
        {view === 'new' && (
          <NewAnalysis text={text} setText={setText} onAnalyze={analyze} loading={loading} current={current}
            onUpdate={updateAnalysis} notify={notify} baseUrl={baseUrl} onSettings={() => go('settings')}
            onClearInput={clearInput} onSample={loadSample} />
        )}
        {view === 'history' && <History history={history} onOpen={openHistory} onDelete={deleteHistory} onStart={() => go('new')} />}
        {view === 'requirements' && <RequirementsView history={history} onOpen={openHistory} />}
        {view === 'settings' && <SettingsView settings={settings} setSettings={setSettings} onClearHistory={clearAll} notify={notify} />}
      </main>
      <Toasts toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
