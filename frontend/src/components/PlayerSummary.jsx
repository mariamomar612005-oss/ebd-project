import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';

// Shown on the home page for players: their stats and next bookings.
export default function PlayerSummary() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/stats/player')
      .then(setStats)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="msg-error" style={{ marginTop: '1rem' }}>{error}</p>;
  if (!stats) return <p style={{ marginTop: '1rem' }}>Loading your dashboard...</p>;

  const tiles = [
    { label: 'Skill rating', value: stats.skillRating.toFixed(1) },
    { label: 'Ranking', value: `#${stats.rank}`, note: `of ${stats.totalPlayers} players` },
    { label: 'Matches played', value: stats.matchesPlayed, note: `${stats.upcomingMatches} upcoming` },
    { label: 'Bookings', value: stats.totalBookings, note: `${stats.ratingsReceived} ratings received` },
  ];

  return (
    <div style={{ marginTop: '2rem' }}>
      <div className="stat-grid">
        {tiles.map((t) => (
          <div key={t.label} className="stat">
            <span className="stat-label">{t.label}</span>
            <span className="stat-value">{t.value}</span>
            {t.note && <span className="stat-note">{t.note}</span>}
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        <div className="card-head">
          <h3>Your next bookings</h3>
          <Link to="/book-court" className="btn">Book a court</Link>
        </div>
        {stats.upcomingBookings.length === 0 && <p>No upcoming bookings.</p>}
        {stats.upcomingBookings.map((b) => (
          <div key={b._id} className="court-row">
            <div>
              <strong style={{ color: 'var(--text-h)' }}>{b.courtId?.name || 'Court'}</strong>
              <span className="tag">{b.courtId?.venueName}</span>
            </div>
            <span>{b.date} · {b.timeSlot}</span>
            <span className="price">{b.totalAmount} EGP</span>
          </div>
        ))}
      </div>

      <div className="hero-actions" style={{ marginTop: '1.5rem', justifyContent: 'flex-start' }}>
        <Link to="/matches" className="btn btn-ghost">Find a match</Link>
        <Link to="/create-match" className="btn btn-ghost">Create a match</Link>
        <Link to="/ratings" className="btn btn-ghost">Rate players</Link>
      </div>
    </div>
  );
}
