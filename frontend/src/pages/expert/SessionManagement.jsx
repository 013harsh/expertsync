import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setBookings, updateBookingStatus } from '../../store/bookingSlice';
import api from '../../services/api';
import { Check, X, Clock, Calendar, RefreshCw } from 'lucide-react';

const statusConfig = {
  confirmed: { class: 'badge-success', label: 'Confirmed' },
  pending: { class: 'badge-pending', label: 'Pending' },
  completed: { class: 'badge-completed', label: 'Completed' },
  cancelled: { class: 'badge-cancelled', label: 'Cancelled' },
};

export default function SessionManagement() {
  const dispatch = useDispatch();
  const { bookings } = useSelector((s) => s.booking);
  const { token } = useSelector((s) => s.auth);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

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

  const handleStatus = async (id, status) => {
    setActionLoading(id + status);
    try {
      await api.updateBookingStatus(token, id, status);
      dispatch(updateBookingStatus({ id, status }));
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 26 }}>Session Management</h1>
          <p style={{ color: 'var(--on-surface-variant)', marginTop: 4 }}>Review and manage all client booking requests.</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={fetchBookings} disabled={loading}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {error && (
        <div style={{ background: '#ffdad6', border: '1px solid var(--error)', borderRadius: 8, padding: '12px 16px', color: '#93000a', fontSize: 14 }}>{error}</div>
      )}

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, background: 'var(--surface-container)', padding: 6, borderRadius: 10, width: 'fit-content', overflowX: 'auto' }}>
        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            style={{ padding: '7px 16px', border: 'none', cursor: 'pointer', borderRadius: 7, fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', background: filter === f ? 'white' : 'transparent', color: filter === f ? 'var(--secondary)' : 'var(--on-surface-variant)', boxShadow: filter === f ? 'var(--shadow-sm)' : 'none', textTransform: 'capitalize' }}>
            {f === 'all' ? `All (${bookings.length})` : `${f} (${bookings.filter((b) => b.status === f).length})`}
          </button>
        ))}
      </div>

      {loading && <div className="page-loading"><div className="spinner" /><p>Loading sessions…</p></div>}

      {!loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0', background: 'white', borderRadius: 12, border: '1px dashed var(--outline-variant)', color: 'var(--on-surface-variant)' }}>
              <Calendar size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
              <p>No sessions for this filter.</p>
            </div>
          ) : (
            filtered.map((session) => {
              const clientName = session.client?.name || session.clientEmail || 'Client';
              return (
                <div key={session._id} className="card animate-fade-in" style={{ padding: '20px 24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 160, flex: 1 }}>
                      <div className="avatar avatar-md" style={{ background: 'var(--secondary)' }}>
                        {clientName.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>{clientName}</div>
                        <div style={{ fontSize: 13, color: 'var(--on-surface-variant)' }}>{session.type}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--on-surface-variant)', fontSize: 13 }}>
                        <Calendar size={14} />
                        {new Date(session.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--on-surface-variant)', fontSize: 13 }}>
                        <Clock size={14} /> {session.time}
                      </div>
                    </div>
                    <div style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 18 }}>${session.rate}</div>
                    <span className={`badge ${statusConfig[session.status]?.class}`}>{statusConfig[session.status]?.label}</span>
                    {session.status === 'pending' && (
                      <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
                        <button className="btn btn-sm" disabled={actionLoading}
                          onClick={() => handleStatus(session._id, 'confirmed')}
                          style={{ background: 'var(--color-success-bg)', color: 'var(--color-success)', border: 'none', gap: 5 }}>
                          <Check size={14} /> Accept
                        </button>
                        <button className="btn btn-sm btn-ghost" disabled={actionLoading}
                          onClick={() => handleStatus(session._id, 'cancelled')}
                          style={{ color: 'var(--error)', gap: 5 }}>
                          <X size={14} /> Decline
                        </button>
                      </div>
                    )}
                    {session.status === 'confirmed' && (
                      <button className="btn btn-sm btn-ghost" disabled={actionLoading}
                        onClick={() => handleStatus(session._id, 'completed')}
                        style={{ marginLeft: 'auto', color: 'var(--secondary)' }}>
                        Mark Complete
                      </button>
                    )}
                  </div>
                  {session.notes && (
                    <div style={{ marginTop: 12, padding: '10px 14px', background: 'var(--surface-container)', borderRadius: 6, fontSize: 13, color: 'var(--on-surface-variant)', borderLeft: '3px solid var(--secondary)' }}>
                      <strong>Client notes:</strong> {session.notes}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
