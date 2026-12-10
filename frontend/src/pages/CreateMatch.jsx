
import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { isPastSlot } from '../utils/today';

export default function CreateMatch() {
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState('');
  const [skillLevel, setSkillLevel] = useState('Intermediate');
  const [maxPlayers, setMaxPlayers] = useState('4');

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [createdMatch, setCreatedMatch] = useState(null);

  useEffect(() => {
    const loadBookings = async () => {
      try {
        const data = await apiRequest('/bookings/my');
        // Only upcoming bookings can become a match
        setBookings(data.filter((b) => !isPastSlot(b.date, b.timeSlot)));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadBookings();
  }, []);

  const selectedBookingDetails = bookings.find(
    (booking) => booking._id === selectedBooking
  );

  const costPerPlayer = selectedBookingDetails
    ? (selectedBookingDetails.totalAmount / Number(maxPlayers)).toFixed(2)
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    setCreating(true);
    setError('');
    setMessage('');
    setCreatedMatch(null);

    try {
      const data = await apiRequest('/matches', {
        method: 'POST',
        body: {
          bookingId: selectedBooking,
          skillLevel,
          maxPlayers: Number(maxPlayers)
        }
      });

      setMessage(data.message || 'Open match created successfully!');
      setCreatedMatch(data.match);
      setSelectedBooking('');
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return <div className="card">Loading your bookings...</div>;
  }

  return (
    <div style={{ padding: '0 1rem' }}>
      <div className="card-head">
        <div>
          <h2>Create an Open Match</h2>
          <p>Find players to join your court booking.</p>
        </div>
      </div>

      {error && <p className="msg-error">{error}</p>}
      {message && <p className="msg-ok">{message}</p>}

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Match Details</h3>

        {bookings.length === 0 ? (
          <p>
            You don't have any bookings yet. Please book a court before
            creating an open match.
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            <label>
              <strong>Select your booking</strong>
            </label>

            <select
              value={selectedBooking}
              onChange={(e) => setSelectedBooking(e.target.value)}
              required
              style={{
                display: 'block',
                width: '100%',
                margin: '0.5rem 0 1rem'
              }}
            >
              <option value="">Choose one of your bookings</option>

              {bookings.map((booking) => (
                <option key={booking._id} value={booking._id}>
                  {booking.courtId?.venueName} - {booking.courtId?.name}
                  {' | '}{booking.date}
                  {' | '}{booking.timeSlot}
                </option>
              ))}
            </select>

            <label>
              <strong>Required skill level</strong>
            </label>

            <select
              value={skillLevel}
              onChange={(e) => setSkillLevel(e.target.value)}
              style={{
                display: 'block',
                width: '100%',
                margin: '0.5rem 0 1rem'
              }}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <label>
              <strong>Maximum number of players</strong>
            </label>

            <select
              value={maxPlayers}
              onChange={(e) => setMaxPlayers(e.target.value)}
              style={{
                display: 'block',
                width: '100%',
                margin: '0.5rem 0 1rem'
              }}
            >
              <option value="2">2 Players</option>
              <option value="3">3 Players</option>
              <option value="4">4 Players</option>
            </select>

            {selectedBookingDetails && (
              <div className="court-row" style={{ marginTop: '1.5rem' }}>
                <div>
                  <h3>Match Summary</h3>
                  <p>Court: {selectedBookingDetails.courtId?.name}</p>
                  <p>Date: {selectedBookingDetails.date}</p>
                  <p>Time: {selectedBookingDetails.timeSlot}</p>
                  <p>
                    Total court cost: {selectedBookingDetails.totalAmount} EGP
                  </p>
                  <p>
                    Cost per player: {costPerPlayer} EGP
                  </p>
                </div>
              </div>
            )}

            <button type="submit" disabled={creating}>
              {creating ? 'Creating match...' : 'Create Open Match'}
            </button>
          </form>
        )}
      </div>

      {createdMatch && (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <h3>Created Match Summary</h3>
          <p>Skill level: {createdMatch.skillLevel}</p>
          <p>Maximum players: {createdMatch.maxPlayers}</p>
          <p>
            Cost per player: {createdMatch.costPerPlayer} EGP
          </p>
          <p>Status: {createdMatch.isFull ? 'Full' : 'Open'}</p>
        </div>
      )}
    </div>
  );
}
