import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addBooking, clearCurrentBooking } from '../../store/bookingSlice';
import api from '../../services/api';
import { ArrowLeft, Calendar, Clock, User, FileText, CreditCard, Shield } from 'lucide-react';

export default function ConfirmBooking() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentBooking } = useSelector((s) => s.booking);
  const { user, token } = useSelector((s) => s.auth);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  if (!currentBooking) {
    navigate('/');
    return null;
  }

  const { expert, selectedDate, selectedTime } = currentBooking;
  const dateObj = new Date(selectedDate);
  const dateDisplay = dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const expertUser = expert?.user || {};
  const expertName = expertUser?.name || 'Expert';
  const serviceFee = Math.round((expert?.rate || 0) * 0.05);
  const total = (expert?.rate || 0) + serviceFee;

  const handleConfirm = async () => {
    setLoading(true);
    setApiError('');
    try {
      const res = await api.createBooking(token, {
        expertId: expert._id,
        date: dateObj.toISOString().split('T')[0],
        time: selectedTime,
        type: `Session with ${expertName}`,
        notes,
      });
      dispatch(addBooking(res.data));
      dispatch(clearCurrentBooking());
      navigate('/booking-confirmed', { state: { booking: res.data } });
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '32px var(--sp-lg)' }}>
      <button onClick={() => navigate(-1)} className="btn btn-ghost" style={{ marginBottom: 24, padding: '8px 0' }}>
        <ArrowLeft size={18} /> Back
      </button>
      <h1 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 28, marginBottom: 8 }}>Confirm Booking</h1>
      <p style={{ color: 'var(--on-surface-variant)', marginBottom: 32 }}>Review your session details before confirming.</p>

      {apiError && (
        <div style={{ background: '#ffdad6', border: '1px solid var(--error)', borderRadius: 8, padding: '12px 16px', marginBottom: 24, fontSize: 14, color: '#93000a' }}>
          ⚠️ {apiError}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 32, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Expert</h3>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <div className="avatar avatar-lg" style={{ background: expert?.avatarColor || '#1a2b3c' }}>
                {expertUser?.avatar || expertName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 17 }}>{expertName}</div>
                <div style={{ color: 'var(--secondary)', fontSize: 14, marginTop: 3 }}>{expert?.title}</div>
              </div>
            </div>
          </div>
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Session Details</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { icon: Calendar, label: 'Date', value: dateDisplay },
                { icon: Clock, label: 'Time', value: `${selectedTime} (60 minutes)` },
                { icon: User, label: 'Client', value: user?.name },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--surface-container)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={18} color="var(--secondary)" />
                  </div>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--on-surface-variant)', fontWeight: 500 }}>{label}</div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>
              <FileText size={15} style={{ display: 'inline', marginRight: 8 }} />Session Goals (Optional)
            </h3>
            <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', marginBottom: 12 }}>Share what you'd like to discuss so the expert can prepare.</p>
            <textarea className="input" placeholder="e.g. I'd like to discuss Q3 leadership challenges…" value={notes} onChange={(e) => setNotes(e.target.value)} style={{ minHeight: 100 }} maxLength={1000} />
            <div style={{ textAlign: 'right', fontSize: 11, color: 'var(--on-surface-variant)', marginTop: 4 }}>{notes.length}/1000</div>
          </div>
        </div>

        <div style={{ position: 'sticky', top: 100 }}>
          <div className="card" style={{ padding: 28 }}>
            <h3 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 18, marginBottom: 20 }}>Order Summary</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
                <span style={{ color: 'var(--on-surface-variant)' }}>Session (60 min)</span>
                <span style={{ fontWeight: 600 }}>${expert?.rate}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
                <span style={{ color: 'var(--on-surface-variant)' }}>Service fee (5%)</span>
                <span style={{ fontWeight: 600 }}>${serviceFee}</span>
              </div>
              <div style={{ height: 1, background: 'var(--outline-variant)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 700 }}>
                <span>Total</span>
                <span style={{ color: 'var(--primary-container)' }}>${total}</span>
              </div>
            </div>
            <div style={{ background: 'var(--surface-container)', borderRadius: 8, padding: 14, marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--on-surface-variant)' }}>
                <CreditCard size={15} color="var(--secondary)" />
                <span>Payment charged after session confirmation</span>
              </div>
            </div>
            <button className="btn btn-primary btn-full btn-lg" onClick={handleConfirm} disabled={loading}>
              {loading ? 'Confirming…' : 'Confirm & Book Session'}
            </button>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 14, color: 'var(--on-surface-variant)', fontSize: 12 }}>
              <Shield size={13} color="var(--color-success)" /> Free cancellation up to 24 hours before
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
