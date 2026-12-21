import { useState } from 'react';
import { Plug, Trash2, Loader2 } from 'lucide-react';
import { testConnection } from '../lib/api.js';

const ENV_URL = import.meta.env.VITE_API_URL || '';

export default function SettingsView({ settings, setSettings, onClearHistory, notify }) {
  const [url, setUrl] = useState(settings.baseUrl || '');
  const [demoOnly, setDemoOnly] = useState(!!settings.demoOnly);
  const [testing, setTesting] = useState(false);
  const effective = url.trim() || ENV_URL;

  const save = () => {
    setSettings({ ...settings, baseUrl: url.trim(), demoOnly });
    notify('success', demoOnly ? 'Using the built-in demo analysis' : effective ? 'Backend settings saved' : 'No backend set. Using the demo analysis');
  };
  const test = async () => {
    if (!effective) return notify('error', 'Enter a backend URL first.');
    setTesting(true);
    try {
      await testConnection(effective);
      notify('success', 'Backend reachable');
    } catch (e) {
      notify('error', `Could not reach backend: ${e.message}`);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="page">
      <section className="intro">
        <h1>Settings</h1>
        <p>Connect the FastAPI analysis service, or keep using the browser-only demo analysis.</p>
      </section>

      <section className="card">
        <h3 className="card-title"><Plug size={18} /> Analysis backend</h3>
        <label className="field-label" htmlFor="base">Backend base URL</label>
        <input id="base" className="text-input" placeholder={ENV_URL || 'http://localhost:8000  (leave empty for demo analysis)'} value={url} onChange={(e) => setUrl(e.target.value)} />
        <p className="muted small">
          {ENV_URL ? <>Default from this deployment: <code>{ENV_URL}</code>. A value typed here overrides it. </> : null}
          The app sends <code>POST /api/analyze</code> with <code>{'{ "request": "…" }'}</code> and checks <code>GET /health</code>. If the backend is unreachable, the demo analysis is used and clearly labelled.
        </p>
        <label className="check-line">
          <input type="checkbox" checked={demoOnly} onChange={(e) => setDemoOnly(e.target.checked)} />
          <span>Use the browser demo analysis only (ignore the backend)</span>
        </label>
        <div className="btn-group">
          <button className="btn ghost" onClick={test} disabled={testing}>{testing ? <><Loader2 size={16} className="spin" /> Testing…</> : 'Test connection'}</button>
          <button className="btn primary" onClick={save}>Save</button>
        </div>
      </section>

      <section className="card">
        <h3 className="card-title"><Trash2 size={18} /> Data</h3>
        <p className="muted">Briefs are stored only in this browser (localStorage). In backend mode, the request text is sent to your analysis service.</p>
        <button className="btn ghost danger" onClick={onClearHistory}>Delete all saved briefs</button>
      </section>
    </div>
  );
}
