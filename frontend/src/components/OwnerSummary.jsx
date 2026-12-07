import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import VenueStats from './VenueStats';
import { getToday } from '../utils/today';

const today = getToday();

// Shown on the home page for venue managers: a quick summary of their venue today.
export default function OwnerSummary() {
  const [courts, setCourts] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/courts')
      .then(setCourts)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div style={{ marginTop: '2rem' }}>
      {error && <p className="msg-error">{error}</p>}
      <VenueStats courts={courts} date={today} />

      <div className="card" style={{ marginTop: '1rem' }}>
        <div className="card-head">
          <h3>Today at your venue</h3>
          <Link to="/venue" className="btn">Manage venue</Link>
        </div>
        {courts.length === 0 && <p>No courts yet. Add your first court to get started.</p>}
        {courts.map((court) => {
          const blockedToday = court.maintenanceSlots.filter((s) => s.date === today);
          return (
            <div key={court._id} className="court-row">
              <div>
                <strong style={{ color: 'var(--text-h)' }}>{court.name}</strong>
                <span className="tag">{court.venueName}</span>
              </div>
              <span className="price">{court.hourlyRate} EGP / hour</span>
              <span>
                {blockedToday.length === 0
                  ? 'All slots open'
                  : `Maintenance: ${blockedToday.map((s) => s.timeSlot).join(', ')}`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
