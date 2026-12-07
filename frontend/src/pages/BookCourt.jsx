
import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { getToday } from '../utils/today';

export default function BookCourt() {
  const [courts, setCourts] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [selectedCourt, setSelectedCourt] = useState('');
  const [date, setDate] = useState(getToday());
  const [selectedSlot, setSelectedSlot] = useState('');

  const [availableSlots, setAvailableSlots] = useState([]);
  const [hourlyRate, setHourlyRate] = useState(0);

  const [loading, setLoading] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookingInProgress, setBookingInProgress] = useState(false);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Load courts and the player's existing bookings
  const loadInitialData = async () => {
    try {
      const [courtsData, bookingsData] = await Promise.all([
        apiRequest('/courts'),
        apiRequest('/bookings/my')
      ]);

      setCourts(courtsData);
      setBookings(bookingsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load the player's bookings again after a reservation
  const loadBookings = async () => {
    const data = await apiRequest('/bookings/my');
    setBookings(data);
  };

  // Get available slots for the selected court and date
  const loadAvailability = async () => {
    if (!selectedCourt || !date) {
      setAvailableSlots([]);
      return;
    }

    setLoadingSlots(true);
    setError('');
    setSelectedSlot('');
    setAvailableSlots([]);

    try {
      const data = await apiRequest(
        `/bookings/available?courtId=${selectedCourt}&date=${date}`
      );

      setAvailableSlots(data.availableSlots);
      setHourlyRate(data.hourlyRate);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingSlots(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    loadAvailability();
  }, [selectedCourt, date]);

  // Confirm and create a booking
  const handleBooking = async () => {
    if (!selectedCourt || !date || !selectedSlot) {
      setError('Please select a court, date and time slot.');
      return;
    }

    setBookingInProgress(true);
    setError('');
    setMessage('');

    try {
      await apiRequest('/bookings', {
        method: 'POST',
        body: {
          courtId: selectedCourt,
          date,
          timeSlot: selectedSlot
        }
      });

      setMessage('Your court has been booked successfully!');
      setSelectedSlot('');

      await loadBookings();
      await loadAvailability();
    } catch (err) {
      setError(err.message);
      await loadAvailability();
    } finally {
      setBookingInProgress(false);
    }
  };

  const selectedCourtDetails = courts.find(
    (court) => court._id === selectedCourt
  );

  if (loading) {
    return <div className="card">Loading booking page...</div>;
  }

  return (
    <div style={{ padding: '0 1rem' }}>
      <div className="card-head">
        <div>
          <h2>Book a Court</h2>
          <p>Choose your court, date and preferred playing time.</p>
        </div>
      </div>

      {error && <p className="msg-error">{error}</p>}
      {message && <p className="msg-ok">{message}</p>}

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Make a booking</h3>

        {courts.length === 0 ? (
          <p>No courts are currently available.</p>
        ) : (
          <>
            <label>
              <strong>Select a court</strong>
            </label>

            <select
              value={selectedCourt}
              onChange={(e) => setSelectedCourt(e.target.value)}
              style={{ display: 'block', width: '100%', margin: '0.5rem 0 1rem' }}
            >
              <option value="">Choose a court</option>
              {courts.map((court) => (
                <option key={court._id} value={court._id}>
                  {court.venueName} - {court.name}
                </option>
              ))}
            </select>

            {selectedCourtDetails && (
              <p>
                Price: <span className="price">
                  {selectedCourtDetails.hourlyRate} EGP / hour
                </span>
              </p>
            )}

            <label>
              <strong>Select a date</strong>
            </label>

            <input
              type="date"
              min={getToday()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={{ display: 'block', margin: '0.5rem 0 1rem' }}
            />

            {selectedCourt && (
              <>
                <h3>Available time slots</h3>

                {loadingSlots && <p>Checking availability...</p>}

                {!loadingSlots && availableSlots.length === 0 && (
                  <p>No available slots for this date. Please try another date.</p>
                )}

                {!loadingSlots && availableSlots.length > 0 && (
                  <div className="slot-grid">
                    {availableSlots.map((slot) => (
                      <button
                        type="button"
                        key={slot}
                        className={
                          selectedSlot === slot ? 'slot selected' : 'slot'
                        }
                        style={
                          selectedSlot === slot
                            ? { outline: '3px solid var(--accent)' }
                            : {}
                        }
                        onClick={() => setSelectedSlot(slot)}
                      >
                        {slot}
                        <br />
                        <small>
                          {selectedSlot === slot ? 'Selected' : 'Available'}
                        </small>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            {selectedSlot && (
              <div style={{ marginTop: '1.5rem' }}>
                <p>
                  <strong>Booking summary</strong>
                </p>
                <p>Court: {selectedCourtDetails?.name}</p>
                <p>Date: {date}</p>
                <p>Time: {selectedSlot}</p>
                <p>Total: <span className="price">{hourlyRate} EGP</span></p>

                <button
                  onClick={handleBooking}
                  disabled={bookingInProgress}
                >
                  {bookingInProgress ? 'Booking...' : 'Confirm booking'}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h3 style={{ marginTop: 0 }}>My Bookings</h3>

        {bookings.length === 0 ? (
          <p>You haven't made any bookings yet.</p>
        ) : (
          bookings.map((booking) => (
            <div key={booking._id} className="court-row">
              <div>
                <strong>
                  {booking.courtId?.venueName} - {booking.courtId?.name || 'Court'}
                </strong>
                <p>Date: {booking.date}</p>
                <p>Time: {booking.timeSlot}</p>
                <p>
                  Amount: <span className="price">
                    {booking.totalAmount} EGP
                  </span>
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
