import { FlaskConical, Server } from 'lucide-react';

export default function ModeBanner({ mode, baseUrl, onSettings }) {
  if (mode === 'backend' || (baseUrl && mode !== 'demo')) {
    return (
      <div className="mode-banner backend">
        <Server size={16} />
        <span>Connected to backend analysis service.</span>
      </div>
    );
  }
  return (
    <div className="mode-banner demo">
      <FlaskConical size={16} />
      <span>
        <b>Demo analysis.</b> Rule-based and runs in your browser, no AI model is used. It only reports what your text literally contains.
      </span>
      <button className="link-btn" onClick={onSettings}>Connect backend</button>
    </div>
  );
}
