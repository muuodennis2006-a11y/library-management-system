import { useState } from 'react';
import { CalendarClock, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const LIBRARY_SPACES = [
  { id: 'quiet-pod-a', name: 'Quiet Study Pod A (1–2 seats)' },
  { id: 'collab-room-b', name: 'Group Collaboration Room B (4–6 seats)' },
  { id: 'media-studio-c', name: 'Multimedia Studio C (3–4 seats)' },
  { id: 'research-carrel-d', name: 'Research Carrel D (Individual)' },
];

function getTodayIso() {
  return new Date().toISOString().split('T')[0];
}

function readBookings(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function SpaceBookingPage() {
  const { user } = useAuth();
  const storageKey = `space_bookings_${user?.id || 'guest'}`;

  const [space, setSpace] = useState(LIBRARY_SPACES[0].id);
  const [date, setDate] = useState(getTodayIso);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('12:00');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [bookings, setBookings] = useState(() => readBookings(storageKey));

  const persistBookings = (next) => {
    setBookings(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!space || !date || !startTime || !endTime) {
      setError('Please select a space, date, start time, and end time.');
      return;
    }

    if (endTime <= startTime) {
      setError('End time must be later than start time.');
      return;
    }

    const hasConflict = bookings.some(
      (b) =>
        b.space === space &&
        b.date === date &&
        startTime < b.endTime &&
        endTime > b.startTime,
    );

    if (hasConflict) {
      setError('This space is already reserved during the selected time slot.');
      return;
    }

    const selectedSpace = LIBRARY_SPACES.find((s) => s.id === space);
    const newBooking = {
      id: Date.now(),
      space,
      spaceName: selectedSpace?.name || space,
      date,
      startTime,
      endTime,
      notes: notes.trim(),
    };

    persistBookings([newBooking, ...bookings]);
    setNotes('');
    setSuccess(`Reserved ${newBooking.spaceName} on ${date} (${startTime}–${endTime}).`);
  };

  const handleCancel = (bookingId) => {
    persistBookings(bookings.filter((b) => b.id !== bookingId));
  };

  return (
    <div>
      <header className="hero-header">
        <h1 className="hero-title">Book a Study Space</h1>
        <p className="hero-copy">
          Reserve a quiet pod, collaboration room, or studio slot for your study session.
        </p>
      </header>

      <div className="booking-layout">
        <section className="form-card">
          <h2 className="form-title">New Reservation</h2>
          <p className="form-subtitle">Choose a library space and preferred time window.</p>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="alert alert-success" role="status">
              {success}
            </div>
          )}

          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="booking-space" className="form-label">
                Study Space
              </label>
              <select
                id="booking-space"
                name="space"
                className="form-input"
                value={space}
                onChange={(e) => setSpace(e.target.value)}
                required
              >
                {LIBRARY_SPACES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="booking-date" className="form-label">
                Date
              </label>
              <input
                id="booking-date"
                name="date"
                type="date"
                className="form-input"
                min={getTodayIso()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-field">
                <label htmlFor="booking-start" className="form-label">
                  Start Time
                </label>
                <input
                  id="booking-start"
                  name="startTime"
                  type="time"
                  className="form-input"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="booking-end" className="form-label">
                  End Time
                </label>
                <input
                  id="booking-end"
                  name="endTime"
                  type="time"
                  className="form-input"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="booking-notes" className="form-label">
                Purpose (optional)
              </label>
              <input
                id="booking-notes"
                name="notes"
                type="text"
                className="form-input"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Exam prep or team project"
              />
            </div>

            <button type="submit" className="btn btn-primary">
              <CalendarClock size={16} />
              Reserve Space
            </button>
          </form>
        </section>

        <section>
          <h2 style={{ marginTop: 0 }}>Your Reservations ({bookings.length})</h2>
          {bookings.length === 0 ? (
            <div className="state-panel" style={{ margin: 0 }}>
              <CalendarClock className="state-icon" size={28} />
              <p style={{ margin: 0 }}>No reservations yet. Submit the form to book a slot.</p>
            </div>
          ) : (
            <div className="list-stack">
              {bookings.map((booking) => (
                <div key={booking.id} className="list-item">
                  <div>
                    <strong>{booking.spaceName}</strong>
                    <p className="book-author" style={{ margin: '0.2rem 0 0' }}>
                      {booking.date} &middot; {booking.startTime}–{booking.endTime}
                    </p>
                    {booking.notes && (
                      <p className="book-author" style={{ margin: '0.2rem 0 0' }}>
                        {booking.notes}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleCancel(booking.id)}
                  >
                    <Trash2 size={14} />
                    Cancel
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
