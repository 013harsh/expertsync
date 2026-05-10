import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import { TrendingUp, Users, DollarSign, Star, Calendar, RefreshCw } from 'lucide-react';

const statusConfig = {
  confirmed: { class: 'badge-success', label: 'Confirmed' },
  pending: { class: 'badge-pending', label: 'Pending' },
  completed: { class: 'badge-completed', label: 'Completed' },
  cancelled: { class: 'badge-cancelled', label: 'Cancelled' },
};

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="card" style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--on-surface-variant)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
          <p style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 30, color: 'var(--primary-container)' }}>{value}</p>
          {sub && <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', marginTop: 4 }}>{sub}</p>}
        </div>
        <div style={{ width: 48, height: 48, borderRadius: 12, background: color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={22} color={color} />
        </div>
      </div>
    </div>
  );
}

export default function ExpertDashboard() {
  const { token, user } = useSelector((s) => s.auth);
  const [bookings, setBookings] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [profileRes, bookingsRes] = await Promise.all([
          api.getMyExpertProfile(token),
          api.getBookings(token),
        ]);
        setProfile(profileRes.data);
        setBookings(Array.isArray(bookingsRes.data) ? bookingsRes.data : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="page-loading"><div className="spinner" /><p>Loading dashboard…</p></div>;

  const upcoming = bookings.filter((b) => ['confirmed', 'pending'].includes(b.status));
  const completed = bookings.filter((b) => b.status === 'completed');
  const totalEarnings = completed.reduce((sum, b) => sum + (b.rate || 0), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div>
        <h1 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 26 }}>Good day, {user?.name?.split(' ')[0]} 👋</h1>
        {profile && <p style={{ color: 'var(--on-surface-variant)', marginTop: 4 }}>{profile.title}</p>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
        <StatCard icon={Calendar} label="Total Bookings" value={bookings.length} sub="All time" color="var(--secondary)" />
        <StatCard icon={Users} label="Upcoming" value={upcoming.length} sub="Pending + confirmed" color="#0891b2" />
        <StatCard icon={DollarSign} label="Earnings" value={`$${totalEarnings.toLocaleString()}`} sub="From completed sessions" color="var(--color-success)" />
        <StatCard icon={Star} label="Avg Rating" value={profile?.rating ? profile.rating.toFixed(1) : 'New'} sub={`${profile?.reviewCount || 0} reviews`} color="#f59e0b" />
      </div>

      <div className="card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 17 }}>Recent Bookings</h2>
          <span style={{ fontSize: 13, color: 'var(--secondary)', fontWeight: 600 }}>{bookings.length} total</span>
        </div>

        {bookings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--on-surface-variant)' }}>
            <Calendar size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
            <p>No bookings yet. Your profile is live — clients can discover and book you.</p>
          </div>
        ) : (
          <div>
            {bookings.slice(0, 8).map((booking) => {
              const clientName = booking.client?.name || booking.clientEmail || 'Client';
              return (
                <div key={booking._id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '13px 0', borderBottom: '1px solid var(--outline-variant)' }}>
                  <div className="avatar avatar-sm" style={{ background: 'var(--secondary)', flexShrink: 0 }}>
                    {clientName.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{clientName}</div>
                    <div style={{ color: 'var(--on-surface-variant)', fontSize: 13 }}>{booking.type}</div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>
                      {new Date(booking.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--on-surface-variant)' }}>{booking.time}</div>
                  </div>
                  <span className={`badge ${statusConfig[booking.status]?.class}`} style={{ flexShrink: 0 }}>
                    {statusConfig[booking.status]?.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Profile summary */}
      {profile && (
        <div className="card" style={{ padding: 24 }}>
          <h2 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 17, marginBottom: 16 }}>Your Profile</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
            {[
              ['Category', profile.category],
              ['Rate', `$${profile.rate}/session`],
              ['Experience', profile.experience],
              ['Sessions Done', profile.totalSessions || 0],
            ].map(([label, val]) => (
              <div key={label} style={{ background: 'var(--surface-container)', borderRadius: 8, padding: '12px 16px' }}>
                <div style={{ fontSize: 11, color: 'var(--on-surface-variant)', fontWeight: 600, marginBottom: 4, textTransform: 'uppercase' }}>{label}</div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{val}</div>
              </div>
            ))}
          </div>
          {(profile.slots || []).length > 0 && (
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--on-surface-variant)', marginBottom: 8, textTransform: 'uppercase' }}>Your Available Slots</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {profile.slots.map((s) => (
                  <span key={s} style={{ background: 'var(--color-success-bg)', color: 'var(--color-success)', fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 4 }}>{s}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
