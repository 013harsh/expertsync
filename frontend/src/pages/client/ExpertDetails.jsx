import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setSelectedExpert, setLoading } from '../../store/expertSlice';
import { startBooking } from '../../store/bookingSlice';
import api from '../../services/api';
import { watchExpert } from '../../services/socket';
import { ArrowLeft, MapPin, Globe, Clock, Users, Calendar, CheckCircle2, Wifi } from 'lucide-react';

function getDatesForDays(availableDays, count = 10) {
  const dayMap = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 0 };
  const dates = [];
  const d = new Date();
  d.setDate(d.getDate() + 1); // start from tomorrow
  while (dates.length < count) {
    const dayName = Object.keys(dayMap).find((k) => dayMap[k] === d.getDay());
    if (dayName && availableDays.includes(dayName)) {
      dates.push(new Date(d));
    }
    d.setDate(d.getDate() + 1);
  }
  return dates.slice(0, 8);
}

export default function ExpertDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { selectedExpert: expert, loading } = useSelector((s) => s.expert);
  const { token } = useSelector((s) => s.auth);

  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [availableDates, setAvailableDates] = useState([]);
  const [slots, setSlots] = useState([]); // { time, available } from API
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [liveConnected, setLiveConnected] = useState(false);

  // Load expert profile
  useEffect(() => {
    const fetch = async () => {
      dispatch(setLoading(true));
      try {
        const res = await api.getExpert(id);
        dispatch(setSelectedExpert(res.data));
      } catch (err) {
        console.error(err);
      } finally {
        dispatch(setLoading(false));
      }
    };
    fetch();
  }, [id]);

  // Build available dates once expert loads
  useEffect(() => {
    if (expert?.availability?.length) {
      setAvailableDates(getDatesForDays(expert.availability));
    }
  }, [expert]);

  // Fetch available slots when date is selected
  const fetchSlots = useCallback(async (date) => {
    if (!id || !date) return;
    setSlotsLoading(true);
    try {
      const dateStr = date.toISOString().split('T')[0];
      const res = await api.getAvailableSlots(id, dateStr);
      setSlots(res.data || []);
    } catch (err) {
      console.error('Failed to fetch slots:', err);
      // Fallback to all slots marked available
      setSlots((expert?.slots || []).map((t) => ({ time: t, available: true })));
    } finally {
      setSlotsLoading(false);
    }
  }, [id, expert]);

  useEffect(() => {
    if (selectedDate) {
      setSelectedTime(null);
      fetchSlots(selectedDate);
    }
  }, [selectedDate]);

  // Socket.io: real-time slot updates
  useEffect(() => {
    if (!id) return;
    const unwatch = watchExpert(
      id,
      // slot booked → mark it unavailable
      (data) => {
        setSlots((prev) => prev.map((s) => s.time === data.time ? { ...s, available: false } : s));
        if (selectedTime === data.time) setSelectedTime(null);
      },
      // slot released → mark it available
      (data) => {
        setSlots((prev) => prev.map((s) => s.time === data.time ? { ...s, available: true } : s));
      }
    );
    setLiveConnected(true);
    return () => { unwatch(); setLiveConnected(false); };
  }, [id]);

  const handleBookNow = () => {
    if (!selectedDate || !selectedTime) return;
    dispatch(startBooking({
      expert,
      selectedDate: selectedDate.toISOString(),
      selectedTime,
    }));
    navigate('/confirm-booking');
  };

  if (loading || !expert) {
    return <div className="page-loading container"><div className="spinner" /><p>Loading expert profile…</p></div>;
  }

  const user = expert.user || {};
  const name = user.name || 'Expert';
  const avatar = user.avatar || name.slice(0, 2).toUpperCase();
  const dateStr = (d) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <div className="container" style={{ padding: '32px var(--sp-lg)' }}>
      <button onClick={() => navigate(-1)} className="btn btn-ghost" style={{ marginBottom: 24, padding: '8px 0' }}>
        <ArrowLeft size={18} /> Back to Experts
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 32, alignItems: 'start' }}>
        {/* Left: Expert info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="card" style={{ padding: 32 }}>
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              <div className="avatar avatar-xl" style={{ background: expert.avatarColor || '#1a2b3c' }}>{avatar}</div>
              <div style={{ flex: 1, minWidth: 200 }}>
                <h1 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 28, color: 'var(--primary-container)', marginBottom: 4 }}>{name}</h1>
                <p style={{ color: 'var(--secondary)', fontWeight: 600, fontSize: 16, marginBottom: 12 }}>{expert.title}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <span key={i} style={{ fontSize: 16, color: i <= Math.round(expert.rating || 0) ? '#f59e0b' : '#e2e8f0' }}>★</span>
                    ))}
                    <span style={{ fontWeight: 700, fontSize: 15, marginLeft: 4 }}>{expert.rating?.toFixed(1) || 'New'}</span>
                    <span style={{ color: 'var(--on-surface-variant)', fontSize: 14 }}>({expert.reviewCount || 0} reviews)</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                  {expert.location && <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--on-surface-variant)', fontSize: 14 }}><MapPin size={15} /> {expert.location}</div>}
                  {expert.experience && <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--on-surface-variant)', fontSize: 14 }}><Clock size={15} /> {expert.experience}</div>}
                  {expert.totalSessions > 0 && <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--on-surface-variant)', fontSize: 14 }}><Users size={15} /> {expert.totalSessions}+ sessions</div>}
                </div>
              </div>
            </div>
          </div>

          {expert.bio && (
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 18, marginBottom: 14, color: 'var(--primary-container)' }}>About</h2>
              <p style={{ color: 'var(--on-surface-variant)', lineHeight: 1.7, fontSize: 15 }}>{expert.bio}</p>
            </div>
          )}

          {(expert.expertise || []).length > 0 && (
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 18, marginBottom: 14, color: 'var(--primary-container)' }}>Areas of Expertise</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {expert.expertise.map((tag) => (
                  <div key={tag} style={{ display: 'flex', alignItems: 'center', gap: 7, background: 'var(--surface-container)', padding: '8px 14px', borderRadius: 'var(--radius-sm)', fontSize: 14, fontWeight: 500 }}>
                    <CheckCircle2 size={15} color="var(--color-success)" /> {tag}
                  </div>
                ))}
              </div>
            </div>
          )}

          {(expert.languages || []).length > 0 && (
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 18, marginBottom: 14, color: 'var(--primary-container)' }}>Languages</h2>
              <div style={{ display: 'flex', gap: 10 }}>
                {expert.languages.map((lang) => (
                  <div key={lang} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--surface-container-high)', padding: '7px 14px', borderRadius: 'var(--radius-sm)', fontSize: 14 }}>
                    <Globe size={14} color="var(--secondary)" /> {lang}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Booking panel */}
        <div style={{ position: 'sticky', top: 100 }}>
          <div className="card" style={{ padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div>
                <span style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 32, color: 'var(--primary-container)' }}>${expert.rate}</span>
                <span style={{ color: 'var(--on-surface-variant)', fontSize: 14 }}> / session</span>
              </div>
              <span className="badge badge-success">Available</span>
            </div>

            {/* Live indicator */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16, fontSize: 12, color: liveConnected ? 'var(--color-success)' : 'var(--on-surface-variant)' }}>
              <Wifi size={12} />
              {liveConnected ? 'Live availability' : 'Connecting…'}
            </div>

            <div style={{ height: 1, background: 'var(--outline-variant)', marginBottom: 20 }} />

            {/* Date selection */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 14, fontWeight: 600, marginBottom: 12, color: 'var(--primary-container)' }}>
                <Calendar size={15} /> Select a Date
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {availableDates.map((d, i) => (
                  <button key={i} onClick={() => setSelectedDate(d)}
                    style={{ padding: '8px 10px', borderRadius: 6, border: '1.5px solid', borderColor: selectedDate?.toDateString() === d.toDateString() ? 'var(--secondary)' : 'var(--outline-variant)', background: selectedDate?.toDateString() === d.toDateString() ? 'rgba(4,83,205,0.08)' : 'white', color: selectedDate?.toDateString() === d.toDateString() ? 'var(--secondary)' : 'var(--on-surface)', cursor: 'pointer', fontSize: 12, fontWeight: 500 }}>
                    {dateStr(d)}
                  </button>
                ))}
              </div>
            </div>

            {/* Time slots — real-time */}
            {selectedDate && (
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, display: 'block', color: 'var(--primary-container)' }}>Select a Time</label>
                {slotsLoading ? (
                  <div style={{ textAlign: 'center', padding: 16 }}><div className="spinner" style={{ width: 24, height: 24, margin: '0 auto' }} /></div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {slots.map((slot) => (
                      <button key={slot.time}
                        disabled={!slot.available}
                        onClick={() => slot.available && setSelectedTime(slot.time)}
                        style={{ padding: '8px', borderRadius: 6, border: '1.5px solid', borderColor: !slot.available ? 'var(--outline-variant)' : selectedTime === slot.time ? 'var(--secondary)' : 'var(--outline-variant)', background: !slot.available ? 'var(--surface-container)' : selectedTime === slot.time ? 'var(--secondary)' : 'white', color: !slot.available ? 'var(--outline)' : selectedTime === slot.time ? 'white' : 'var(--on-surface)', cursor: slot.available ? 'pointer' : 'not-allowed', fontSize: 13, fontWeight: 500, opacity: slot.available ? 1 : 0.5, position: 'relative' }}>
                        {slot.time}
                        {!slot.available && <span style={{ fontSize: 9, display: 'block', color: 'var(--error)', fontWeight: 700 }}>BOOKED</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button className="btn btn-primary btn-full btn-lg" disabled={!selectedDate || !selectedTime} onClick={handleBookNow}>
              {!selectedDate ? 'Select a date first' : !selectedTime ? 'Select a time' : 'Book Session'}
            </button>
            <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--on-surface-variant)', marginTop: 12 }}>
              You won't be charged yet. Review on next page.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
