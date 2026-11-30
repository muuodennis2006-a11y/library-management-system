import { useCallback, useEffect, useState } from 'react';
import { CalendarClock, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
function getTodayIso() {
  return new Date().toISOString().split('T')[0];
}
export default function SpaceBookingPage() {
  const { token } = useAuth();
  const [spaces, setSpaces] = useState([]);
  const [spaceId, setSpaceId] = useState('');
  const [date, setDate] = useState(getTodayIso);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('12:00');
  const [notes, setNotes] = useState('');
  const [bookings, setBookings] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const loadSpacesAndBookings = useCallback(async (signal) => {
    try {
      const [spacesRes, bookingsRes] = await Promise.all([
        fetch(`${API_URL}/spaces`, { signal }),
        fetch(`${API_URL}/bookings/my`, {
          headers: { Authorization: `Bearer ${token}` },
          signal,
        }),
      ]);
      if (spacesRes.ok) {
        const spaceList = await spacesRes.json();
        if (Array.isArray(spaceList)) {
          setSpaces(spaceList);
          setSpaceId((prev) => prev || (spaceList[0] ? String(spaceList[0].id) : ''));
        }
      }
      if (bookingsRes.ok) {
        const bookingList = await bookingsRes.json();
        if (Array.isArray(bookingList)) {
          setBookings(bookingList);
        }
      }
    } catch {
      // Ignore abort errors
    }
  }, [token]);
  useEffect(() => {
    const controller = new AbortController();
    loadSpacesAndBookings(controller.signal);
    return () => controller.abort();
  }, [loadSpacesAndBookings]);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!spaceId || !date || !startTime || !endTime) {
      setError('Please select a space, date, start time, and end time.');
      return;
    }
    if (endTime <= startTime) {
      setError('End time must be later than start time.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          spaceId: Number(spaceId),
          date,
          startTime,
          endTime,
          notes: notes.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message || 'Could not reserve space.';
        throw new Error(message);
      }
      setNotes('');
      setSuccess(
        `Reserved ${data.space?.name || 'space'} on ${date} (${startTime}–${endTime}).`,
      );
      await loadSpacesAndBookings();
    } catch (err) {
      setError(err.message || 'Reservation failed.');
    } finally {
      setSubmitting(false);
    }
  };
  const handleCancel = async (bookingId) => {
    setError('');
    try {
      const res = await fetch(`${API_URL}/bookings/${bookingId}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        throw new Error('Could not cancel reservation.');
      }
      await loadSpacesAndBookings();
    } catch (err) {
      setError(err.message || 'Could not cancel reservation.');
    }
  };
  return (
    <div>
      <header className="hero-header">
        <h1 className="hero-title">Book a Study Space</h1>
        <p className="hero-copy">
          Reserve a quiet pod, collaboration room, or studio slot with server-side conflict protection.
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
                value={spaceId}
                onChange={(e) => setSpaceId(e.target.value)}
                required
              >
                {spaces.length === 0 && <option value="">Loading spaces...</option>}
                {spaces.map((item) => (
                  <option key={item.id} value={String(item.id)}>
                    {item.name} ({item.capacity} seats)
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
            <button type="submit" className="btn btn-primary" disabled={submitting || !spaceId}>
              <CalendarClock size={16} />
              {submitting ? 'Reserving...' : 'Reserve Space'}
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
                    <strong>{booking.space?.name}</strong>
                    <p className="book-author" style={{ margin: '0.2rem 0 0' }}>
                      {String(booking.date).slice(0, 10)} &middot; {booking.startTime}–{booking.endTime} &middot; {booking.status}
                    </p>
                    {booking.notes && (
                      <p className="book-author" style={{ margin: '0.2rem 0 0' }}>
                        {booking.notes}
                      </p>
                    )}
                  </div>
                  {booking.status !== 'CANCELLED' && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleCancel(booking.id)}
                    >
                      <Trash2 size={14} />
                      Cancel
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}