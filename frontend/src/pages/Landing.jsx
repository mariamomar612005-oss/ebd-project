import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
  {
    title: 'Book a court',
    text: 'See open slots at local venues and reserve your hour in a few taps.',
  },
  {
    title: 'Find your four',
    text: 'Post an open match or join one that fits your level. The cost is split for you.',
  },
  {
    title: 'Run your venue',
    text: 'Venue managers add courts, set hourly prices and block slots for maintenance.',
  },
];

const steps = [
  'Create your free account as a player or venue manager.',
  'Book a court, or join an open match near you.',
  'Play, log the score and rate the players you met.',
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <main>
      <section className="hero">
        <span className="eyebrow">Padel, made simple</span>
        <h1 id="project-name">PadelMatch</h1>
        <p className="lead">Book padel courts, find players and join matches.</p>
        <div className="hero-actions">
          {user ? (
            <Link to="/home" className="btn">Go to your dashboard</Link>
          ) : (
            <>
              <Link to="/register" className="btn">Get started</Link>
              <Link to="/login" className="btn btn-ghost">Log in</Link>
            </>
          )}
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Everything you need on and off the court</h2>
        <div className="feature-grid">
          {features.map((f, i) => (
            <div key={f.title} className="card feature">
              <span className="feature-num">0{i + 1}</span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">How it works</h2>
        <ol className="steps">
          {steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>
    </main>
  );
}
