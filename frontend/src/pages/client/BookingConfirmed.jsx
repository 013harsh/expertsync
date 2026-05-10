import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Calendar, Home, List } from 'lucide-react';

export default function BookingConfirmed() {
  const location = useLocation();
  const navigate = useNavigate();
  const booking = location.state?.booking;

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="card animate-fade-in-up" style={{ maxWidth: 520, width: '100%', padding: 48, textAlign: 'center' }}>
        {/* Success icon */}
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--color-success-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
          <CheckCircle2 size={42} color="var(--color-success)" />
        </div>

        <h1 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 28, color: 'var(--primary-container)', marginBottom: 12 }}>
          Booking Confirmed!
        </h1>
        <p style={{ color: 'var(--on-surface-variant)', fontSize: 16, marginBottom: 32, lineHeight: 1.6 }}>
          Your session with <strong>{booking?.expertName || 'the expert'}</strong> has been successfully booked.
        </p>

        {booking && (
          <div style={{ background: 'var(--surface-container)', borderRadius: 10, padding: 20, marginBottom: 32, textAlign: 'left' }}>
            {[
              ['Expert', booking.expertName],
              ['Date', new Date(booking.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })],
              ['Time', booking.time],
              ['Status', booking.status],
            ].map(([label, value]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--outline-variant)', fontSize: 14 }}>
                <span style={{ color: 'var(--on-surface-variant)', fontWeight: 500 }}>{label}</span>
                <span style={{ fontWeight: 600, textTransform: label === 'Status' ? 'capitalize' : 'none', color: label === 'Status' ? 'var(--color-pending)' : 'var(--on-surface)' }}>{value}</span>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button className="btn btn-secondary" onClick={() => navigate('/bookings')}>
            <List size={16} /> My Bookings
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            <Home size={16} /> Browse More
          </button>
        </div>
      </div>
    </div>
  );
}
