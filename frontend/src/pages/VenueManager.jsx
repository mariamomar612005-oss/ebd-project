import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import VenueStats from '../components/VenueStats';
import { getToday } from '../utils/today';

// One-hour slots from 08:00 to 23:00
const TIME_SLOTS = [];
for (let h = 8; h < 23; h++) {
  const start = String(h).padStart(2, '0') + ':00';
  const end = String(h + 1).padStart(2, '0') + ':00';
  TIME_SLOTS.push(`${start}-${end}`);
}

const today = getToday();

// Venue manager dashboard (App.jsx lets only venue managers open it)
export default function VenueManager() {
  const [courts, setCourts] = useState([]);
  const [form, setForm] = useState({ name: '', venueName: '', hourlyRate: '', isIndoor: false });
  const [rates, setRates] = useState({}); // new rate typed for each court
  const [selectedId, setSelectedId] = useState('');
  const [date, setDate] = useState(today);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [bookedSlots, setBookedSlots] = useState([]); // slots players booked

  const load = async () => {
    try {
      const data = await apiRequest('/courts');
      setCourts(data);
    } catch (err) {
      fail(err);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Load which slots players booked on the chosen court and date
  useEffect(() => {
    if (!selectedId) return;
    apiRequest(`/courts/${selectedId}/booked?date=${date}`)
      .then(setBookedSlots)
      .catch(fail);
  }, [selectedId, date]);

  const show = (text) => {
    setError('');
    setMessage(text);
  };

  const fail = (err) => {
    setMessage('');
    setError(err.message);
  };

  // Use case part 1: create a court
  const onCreate = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/courts', { method: 'POST', body: form });
      show(`Court "${form.name}" created.`);
      setForm({ name: '', venueName: '', hourlyRate: '', isIndoor: false });
      setShowForm(false);
      load();
    } catch (err) {
      fail(err);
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
      fail(err);
    }
  };

  const onDelete = async (court) => {
    if (!window.confirm(`Delete ${court.name}? This cannot be undone.`)) return;
    try {
      await apiRequest(`/courts/${court._id}`, { method: 'DELETE' });
      show(`${court.name} deleted.`);
      if (selectedId === court._id) setSelectedId('');
      load();
    } catch (err) {
      fail(err);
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
      fail(err);
    }
  };

  const selected = courts.find((c) => c._id === selectedId);
  const isBlocked = (timeSlot) =>
    selected?.maintenanceSlots.some((s) => s.date === date && s.timeSlot === timeSlot);

  return (
    <div style={{ padding: '0 1rem' }}>
      <div className="card-head">
        <div>
          <h2>Venue manager dashboard</h2>
          <p>Add courts, set prices and block slots for maintenance.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Close' : '+ Add a court'}
        </button>
      </div>

      {error && <p className="msg-error">{error}</p>}
      {message && <p className="msg-ok">{message}</p>}

      <VenueStats courts={courts} date={date} />

      {showForm && (
        <form onSubmit={onCreate} className="add-court-form">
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
            Indoor
          </label>
          <button type="submit">Create court</button>
        </form>
      )}

      <div className="dashboard-grid">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Your courts</h3>
          {courts.length === 0 && <p>No courts yet.</p>}
          {courts.map((court) => (
            <div
              key={court._id}
              className={court._id === selectedId ? 'court-row selected' : 'court-row'}
            >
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
                  placeholder="EGP"
                  value={rates[court._id] || ''}
                  onChange={(e) => setRates({ ...rates, [court._id]: e.target.value })}
                />
                <button onClick={() => onUpdateRate(court)}>Update</button>
                <button className="secondary" onClick={() => setSelectedId(court._id)}>Schedule</button>
                <button className="danger" onClick={() => onDelete(court)}>Delete</button>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          {!selected && (
            <>
              <h3 style={{ marginTop: 0 }}>Maintenance schedule</h3>
              <p>Choose "Schedule" on a court to block or unblock its time slots.</p>
            </>
          )}
          {selected && (
            <>
              <h3 style={{ marginTop: 0 }}>Maintenance for {selected.name}</h3>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              <p style={{ marginTop: '0.75rem' }}>Click a slot to block or unblock it. Booked slots cannot be blocked.</p>
              <div className="slot-grid">
                {TIME_SLOTS.map((slot) => {
                  const booked = bookedSlots.includes(slot);
                  return (
                    <button
                      key={slot}
                      onClick={() => onToggleSlot(slot)}
                      disabled={booked}
                      className={booked ? 'slot booked' : isBlocked(slot) ? 'slot blocked' : 'slot'}
                    >
                      {slot}
                      <br />
                      <small>{booked ? 'Booked' : isBlocked(slot) ? 'Blocked' : 'Open'}</small>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
