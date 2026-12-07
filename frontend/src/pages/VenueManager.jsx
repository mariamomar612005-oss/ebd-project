import { useEffect, useState } from 'react';
import { apiRequest } from '../api';

// One-hour slots from 08:00 to 23:00
const TIME_SLOTS = [];
for (let h = 8; h < 23; h++) {
  const start = String(h).padStart(2, '0') + ':00';
  const end = String(h + 1).padStart(2, '0') + ':00';
  TIME_SLOTS.push(`${start}-${end}`);
}

const today = new Date().toISOString().slice(0, 10);

export default function VenueManager() {
  const [courts, setCourts] = useState([]);
  const [form, setForm] = useState({ name: '', venueName: '', hourlyRate: '', isIndoor: false });
  const [rates, setRates] = useState({}); // new rate typed for each court
  const [selectedId, setSelectedId] = useState('');
  const [date, setDate] = useState(today);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const data = await apiRequest('/courts');
      setCourts(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const show = (text) => {
    setError('');
    setMessage(text);
  };

  // Use case part 1: create a court
  const onCreate = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/courts', { method: 'POST', body: form });
      show(`Court "${form.name}" created.`);
      setForm({ name: '', venueName: '', hourlyRate: '', isIndoor: false });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  // Use case part 2: update the hourly rate
  const onUpdateRate = async (court) => {
    try {
      await apiRequest(`/courts/${court._id}/rate`, {
        method: 'PATCH',
        body: { hourlyRate: rates[court._id] },
      });
      show(`${court.name} now costs ${rates[court._id]} EGP per hour.`);
      setRates({ ...rates, [court._id]: '' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const onDelete = async (court) => {
    try {
      await apiRequest(`/courts/${court._id}`, { method: 'DELETE' });
      show(`${court.name} deleted.`);
      if (selectedId === court._id) setSelectedId('');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  // Use case part 3: block or unblock a slot for maintenance
  const onToggleSlot = async (timeSlot) => {
    try {
      await apiRequest(`/courts/${selectedId}/maintenance`, {
        method: 'PATCH',
        body: { date, timeSlot },
      });
      show('Schedule updated.');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const selected = courts.find((c) => c._id === selectedId);
  const isBlocked = (timeSlot) =>
    selected?.maintenanceSlots.some((s) => s.date === date && s.timeSlot === timeSlot);

  return (
    <div style={{ maxWidth: 720, margin: '2rem auto', padding: '0 1rem' }}>
      <h2>Venue manager dashboard</h2>
      <p style={{ marginBottom: '1.5rem' }}>Add courts, set prices and block slots for maintenance.</p>
      {error && <p className="msg-error">{error}</p>}
      {message && <p className="msg-ok">{message}</p>}

      <form onSubmit={onCreate} style={{ display: 'grid', gap: '0.75rem', margin: '1rem 0 2rem' }}>
        <h3 style={{ marginTop: 0 }}>Add a court</h3>
        <input
          placeholder="Court name, e.g. Court 1"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          placeholder="Venue name"
          value={form.venueName}
          onChange={(e) => setForm({ ...form, venueName: e.target.value })}
        />
        <input
          type="number"
          min="1"
          placeholder="Hourly rate (EGP)"
          value={form.hourlyRate}
          onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })}
        />
        <label>
          <input
            type="checkbox"
            checked={form.isIndoor}
            onChange={(e) => setForm({ ...form, isIndoor: e.target.checked })}
          />{' '}
          Indoor court
        </label>
        <button type="submit">Create court</button>
      </form>

      <div className="card">
      <h3 style={{ marginTop: 0 }}>Your courts</h3>
      {courts.length === 0 && <p>No courts yet.</p>}
      {courts.map((court) => (
        <div key={court._id} className="court-row">
          <div>
            <strong style={{ color: 'var(--text-h)' }}>{court.name}</strong>
            <span className="tag">{court.isIndoor ? 'Indoor' : 'Outdoor'}</span>
            <br />
            {court.venueName} · <span className="price">{court.hourlyRate} EGP / hour</span>
          </div>
          <div className="court-actions">
            <input
              type="number"
              min="1"
              placeholder="New rate"
              value={rates[court._id] || ''}
              onChange={(e) => setRates({ ...rates, [court._id]: e.target.value })}
            />
            <button onClick={() => onUpdateRate(court)}>Update rate</button>
            <button className="secondary" onClick={() => setSelectedId(court._id)}>Manage schedule</button>
            <button className="danger" onClick={() => onDelete(court)}>Delete</button>
          </div>
        </div>
      ))}
      </div>

      {selected && (
        <div className="card" style={{ marginTop: '2rem' }}>
          <h3 style={{ marginTop: 0 }}>Maintenance for {selected.name}</h3>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ maxWidth: 220 }} />
          <p style={{ marginTop: '0.75rem' }}>Click a slot to block or unblock it.</p>
          <div className="slot-grid">
            {TIME_SLOTS.map((slot) => (
              <button
                key={slot}
                onClick={() => onToggleSlot(slot)}
                className={isBlocked(slot) ? 'slot blocked' : 'slot'}
              >
                {slot}
                <br />
                <small>{isBlocked(slot) ? 'Blocked' : 'Open'}</small>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
