export default function SectionCard({ letter, title, subtitle, icon: Icon, tone = 'neutral', count, actions, children, className = '', id }) {
  return (
    <section className={`card section tone-${tone} ${className}`} id={id}>
      <header className="section-head">
        <div className="section-title">
          <span className="section-letter">{letter}</span>
          {Icon && <Icon size={18} className="section-icon" />}
          <div>
            <h3>{title}</h3>
            {subtitle && <p>{subtitle}</p>}
          </div>
        </div>
        <div className="section-right no-print">
          {count !== undefined && <span className="pill">{count}</span>}
          {actions}
        </div>
      </header>
      <div className="section-body">{children}</div>
    </section>
  );
}
