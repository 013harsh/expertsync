import { useEffect, useSelector } from 'react';
import { useDispatch } from 'react-redux';
import { setDashboard } from '../../store/expertSlice';
import api from '../../services/api';
import { Bell, Calendar, Star, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { useState } from 'react';

const notifTypes = {
  booking: { icon: Calendar, color: 'var(--secondary)', bg: 'rgba(4,83,205,0.1)' },
  review: { icon: Star, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  alert: { icon: AlertCircle, color: 'var(--error)', bg: 'rgba(186,26,26,0.1)' },
  system: { icon: CheckCircle2, color: 'var(--color-success)', bg: 'rgba(21,128,61,0.1)' },
};

const mockNotifications = [
  { id: 1, type: 'booking', title: 'New Booking Request', message: 'Michael Torres has requested a Strategy Session on May 15 at 9:00 AM.', time: '5 minutes ago', read: false },
  { id: 2, type: 'review', title: 'New 5-Star Review', message: 'Emma Watson: "Incredible session — Sarah helped me completely reframe my approach to executive leadership."', time: '1 hour ago', read: false },
  { id: 3, type: 'booking', title: 'Booking Confirmed', message: 'Your session with Raj Patel on May 11 has been automatically confirmed.', time: '2 hours ago', read: true },
  { id: 4, type: 'system', title: 'Payout Processed', message: '$750 has been transferred to your bank account for completed sessions this week.', time: '1 day ago', read: true },
  { id: 5, type: 'booking', title: 'Session Reminder', message: 'Reminder: You have a session with Lucia Fernandez tomorrow at 4:00 PM.', time: '1 day ago', read: true },
  { id: 6, type: 'alert', title: 'Cancellation Notice', message: 'John Smith has cancelled his session scheduled for May 8. Refund has been initiated.', time: '2 days ago', read: true },
];

export default function Notifications() {
  const [notifications, setNotifications] = useState(mockNotifications);
  const [filter, setFilter] = useState('all');

  const markAllRead = () => setNotifications(n => n.map(x => ({ ...x, read: true })));
  const markRead = (id) => setNotifications(n => n.map(x => x.id === id ? { ...x, read: true } : x));

  const unread = notifications.filter(n => !n.read).length;
  const filtered = filter === 'all' ? notifications : filter === 'unread' ? notifications.filter(n => !n.read) : notifications.filter(n => n.type === filter);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 26 }}>
            Notifications
            {unread > 0 && (
              <span style={{ marginLeft: 12, background: 'var(--secondary)', color: 'white', fontSize: 13, fontWeight: 600, padding: '2px 10px', borderRadius: 'var(--radius-full)', verticalAlign: 'middle' }}>
                {unread} new
              </span>
            )}
          </h1>
          <p style={{ color: 'var(--on-surface-variant)', marginTop: 4 }}>Stay updated on bookings, reviews, and activity.</p>
        </div>
        {unread > 0 && (
          <button className="btn btn-ghost btn-sm" onClick={markAllRead} style={{ color: 'var(--secondary)', gap: 6 }}>
            <CheckCircle2 size={14} /> Mark all as read
          </button>
        )}
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
        {[
          { value: 'all', label: 'All' },
          { value: 'unread', label: 'Unread' },
          { value: 'booking', label: 'Bookings' },
          { value: 'review', label: 'Reviews' },
          { value: 'system', label: 'System' },
        ].map(f => (
          <button key={f.value} onClick={() => setFilter(f.value)}
            style={{
              padding: '7px 16px', border: 'none', cursor: 'pointer', borderRadius: 'var(--radius-full)',
              fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap',
              background: filter === f.value ? 'var(--secondary)' : 'var(--surface-container)',
              color: filter === f.value ? 'white' : 'var(--on-surface-variant)',
            }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Notification list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 0', background: 'white', borderRadius: 12, border: '1px dashed var(--outline-variant)', color: 'var(--on-surface-variant)' }}>
            <Bell size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
            <p>No notifications here.</p>
          </div>
        ) : (
          filtered.map(n => {
            const { icon: Icon, color, bg } = notifTypes[n.type] || notifTypes.system;
            return (
              <div key={n.id} className="card animate-fade-in" onClick={() => markRead(n.id)}
                style={{ padding: '18px 22px', cursor: 'pointer', borderLeft: !n.read ? `3px solid ${color}` : '3px solid transparent' }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  <div style={{ width: 42, height: 42, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={20} color={color} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                      <div style={{ fontWeight: !n.read ? 700 : 600, fontSize: 15, marginBottom: 4 }}>{n.title}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                        <span style={{ fontSize: 12, color: 'var(--on-surface-variant)' }}>{n.time}</span>
                        {!n.read && <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />}
                      </div>
                    </div>
                    <p style={{ fontSize: 14, color: 'var(--on-surface-variant)', lineHeight: 1.5 }}>{n.message}</p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
