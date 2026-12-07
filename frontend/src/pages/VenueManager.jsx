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
      {error && <p style={{ color: 'tomato' }}>{error}</p>}
      {message && <p style={{ color: 'lightgreen' }}>{message}</p>}

      <form onSubmit={onCreate} style={{ display: 'grid', gap: '0.5rem', marginBottom: '2rem' }}>
        <h3>Add a court</h3>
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

      <h3>Your courts</h3>
      {courts.length === 0 && <p>No courts yet.</p>}
      {courts.map((court) => (
        <div key={court._id} style={{ borderTop: '1px solid gray', padding: '0.75rem 0' }}>
          <strong>{court.name}</strong> · {court.venueName} · {court.isIndoor ? 'Indoor' : 'Outdoor'}
          <br />
          {court.hourlyRate} EGP / hour
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
            <input
              type="number"
              min="1"
              placeholder="New rate"
              value={rates[court._id] || ''}
              onChange={(e) => setRates({ ...rates, [court._id]: e.target.value })}
              style={{ width: 110 }}
            />
            <button onClick={() => onUpdateRate(court)}>Update rate</button>
            <button onClick={() => setSelectedId(court._id)}>Manage schedule</button>
            <button onClick={() => onDelete(court)}>Delete</button>
          </div>
        </div>
      ))}

      {selected && (
        <div style={{ marginTop: '2rem' }}>
          <h3>Maintenance for {selected.name}</h3>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <p>Click a slot to block or unblock it.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '0.5rem' }}>
            {TIME_SLOTS.map((slot) => (
              <button
                key={slot}
                onClick={() => onToggleSlot(slot)}
                style={{ background: isBlocked(slot) ? 'tomato' : 'seagreen', color: 'white' }}
              >
                {slot}
                <br />
                {isBlocked(slot) ? 'Blocked' : 'Open'}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
