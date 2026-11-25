import hewsonHall from '../assets/hewson-hall.jpg';

// Overview only. Static, not a link.
export default function Hero({ title, subtitle }) {
  return (
    <header className="hero" style={{ backgroundImage: `url(${hewsonHall})` }}>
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
