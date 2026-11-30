import hewsonHall from '../assets/hewson-hall.jpg';

// Hub home (crimson tint, as on the real MIS Hub) and the Get Involved overview.
// Static, not a link.
export default function Hero({ title, subtitle, tone = 'dark' }) {
  return (
    <header className={`hero hero-${tone}`} style={{ backgroundImage: `url(${hewsonHall})` }}>
      <div className="hero-overlay" aria-hidden="true" />
      <div className="hero-text">
        <h1 className="hero-title" tabIndex={-1} data-page-title>
          {title}
        </h1>
        <p className="hero-subtitle">{subtitle}</p>
      </div>
    </header>
  );
}
