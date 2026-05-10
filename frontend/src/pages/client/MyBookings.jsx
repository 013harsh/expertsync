import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setBookings, updateBookingStatus } from '../../store/bookingSlice';
import api from '../../services/api';
import { Calendar, Clock, X, Inbox, RefreshCw } from 'lucide-react';

const statusConfig = {
  confirmed: { class: 'badge-success', label: 'Confirmed' },
  pending: { class: 'badge-pending', label: 'Pending' },
  completed: { class: 'badge-completed', label: 'Completed' },
  cancelled: { class: 'badge-cancelled', label: 'Cancelled' },
};

export default function MyBookings() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { bookings } = useSelector((s) => s.booking);
  const { token } = useSelector((s) => s.auth);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getBookings(token);
      dispatch(setBookings(Array.isArray(res.data) ? res.data : []));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await api.updateBookingStatus(token, id, 'cancelled');
      dispatch(updateBookingStatus({ id, status: 'cancelled' }));
    } catch (err) {
      alert(err.message);
    }
  };

  const upcoming = bookings.filter((b) => ['confirmed', 'pending'].includes(b.status));
  const past = bookings.filter((b) => ['completed', 'cancelled'].includes(b.status));

  const BookingCard = ({ booking }) => {
    const expertUser = booking.expert?.user || {};
    const expertName = expertUser?.name || booking.expert?.title || 'Expert';

    return (
      <div className="card animate-fade-in" style={{ marginBottom: 12 }}>
        <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 180 }}>
            <div style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 16 }}>{expertName}</div>
            <div style={{ fontSize: 13, color: 'var(--secondary)', fontWeight: 500, marginTop: 2 }}>{booking.type}</div>
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--on-surface-variant)', fontSize: 14 }}>
              <Calendar size={14} />
              {new Date(booking.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--on-surface-variant)', fontSize: 14 }}>
              <Clock size={14} /> {booking.time}
            </div>
          </div>
          <div style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 18, color: 'var(--primary-container)' }}>${booking.rate}</div>
          <span className={`badge ${statusConfig[booking.status]?.class}`}>{statusConfig[booking.status]?.label}</span>
          {['confirmed', 'pending'].includes(booking.status) && (
            <button className="btn btn-ghost btn-sm" onClick={() => handleCancel(booking._id)} style={{ color: 'var(--error)', gap: 5 }}>
              <X size={14} /> Cancel
            </button>
          )}
        </div>
        {booking.notes && (
          <div style={{ padding: '0 24px 16px', fontSize: 13, color: 'var(--on-surface-variant)', borderTop: '1px solid var(--outline-variant)', paddingTop: 12, marginTop: 0 }}>
            <em>"{booking.notes}"</em>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="container" style={{ padding: '32px var(--sp-lg)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 28 }}>My Bookings</h1>
          <p style={{ color: 'var(--on-surface-variant)', marginTop: 4 }}>Manage your upcoming and past sessions.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost btn-sm" onClick={fetchBookings} disabled={loading}><RefreshCw size={14} /> Refresh</button>
          <button className="btn btn-primary" onClick={() => navigate('/')}>Browse Experts</button>
        </div>
      </div>

      {error && (
        <div style={{ background: '#ffdad6', border: '1px solid var(--error)', borderRadius: 10, padding: 20, marginBottom: 24, color: '#93000a' }}>
          {error} — Make sure the backend is running.
        </div>
      )}

      {loading && <div className="page-loading"><div className="spinner" /><p>Loading bookings…</p></div>}

      {!loading && (
        <>
          <section style={{ marginBottom: 40 }}>
            <h2 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 18, marginBottom: 16, color: 'var(--primary-container)' }}>
              Upcoming ({upcoming.length})
            </h2>
            {upcoming.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--on-surface-variant)', background: 'white', borderRadius: 10, border: '1px dashed var(--outline-variant)' }}>
                <Inbox size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
                <p>No upcoming bookings.{' '}
                  <button onClick={() => navigate('/')} style={{ color: 'var(--secondary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>Browse experts →</button>
                </p>
              </div>
            ) : (
              upcoming.map((b) => <BookingCard key={b._id} booking={b} />)
            )}
          </section>

          {past.length > 0 && (
            <section>
              <h2 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 18, marginBottom: 16, color: 'var(--on-surface-variant)' }}>
                Past Sessions ({past.length})
              </h2>
              {past.map((b) => <BookingCard key={b._id} booking={b} />)}
            </section>
          )}
        </>
      )}
    </div>
  );
}
