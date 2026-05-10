import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginStart, loginSuccess, loginFailure, clearError } from '../store/authSlice';
import api from '../services/api';
import { Zap, Eye, EyeOff, ChevronRight, ChevronLeft, User, Briefcase } from 'lucide-react';

const CATEGORIES = ['Business', 'Legal', 'Healthcare', 'Finance', 'Technology', 'Other'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SLOT_OPTIONS = ['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM', '06:00 PM'];

function Step({ current, total, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
      <div style={{ display: 'flex', gap: 4 }}>
        {Array.from({ length: total }).map((_, i) => (
          <div key={i} style={{ width: i < current ? 24 : 8, height: 6, borderRadius: 3, background: i < current ? 'var(--secondary)' : 'var(--outline-variant)', transition: 'all 0.3s' }} />
        ))}
      </div>
      <span style={{ fontSize: 12, color: 'var(--on-surface-variant)' }}>{label}</span>
    </div>
  );
}

export default function LoginPage() {
  console.log('LoginPage component rendering');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);
  console.log('LoginPage auth state:', { loading, error });

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [role, setRole] = useState(''); // 'client' | 'expert' (for register)
  const [step, setStep] = useState(0); // 0=role select, 1=account info, 2=expert profile (if expert)
  const [showPw, setShowPw] = useState(false);

  // Form state
  const [form, setForm] = useState({ email: '', password: '' });
  const [reg, setReg] = useState({
    name: '', email: '', password: '',
    // expert fields
    title: '', category: '', rate: '', bio: '',
    expertise: '', experience: '1 year',
    location: '', languages: 'English',
    availability: [], slots: [],
  });
  const [formError, setFormError] = useState('');

  const set = (field) => (e) => setReg((r) => ({ ...r, [field]: e.target.value }));
  const toggleDay = (day) => setReg((r) => ({ ...r, availability: r.availability.includes(day) ? r.availability.filter((d) => d !== day) : [...r.availability, day] }));
  const toggleSlot = (slot) => setReg((r) => ({ ...r, slots: r.slots.includes(slot) ? r.slots.filter((s) => s !== slot) : [...r.slots, slot] }));

  // LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();
    dispatch(loginStart());
    try {
      const data = await api.login(form.email, form.password);
      dispatch(loginSuccess(data));
      navigate(data.user.role === 'expert' ? '/expert' : '/');
    } catch (err) {
      dispatch(loginFailure(err.message));
    }
  };

  // REGISTER — step validation
  const validateStep1 = () => {
    if (!reg.name.trim() || reg.name.trim().length < 2) return 'Name must be at least 2 characters.';
    if (!/^\S+@\S+\.\S+$/.test(reg.email)) return 'Enter a valid email address.';
    if (reg.password.length < 6) return 'Password must be at least 6 characters.';
    return '';
  };
  const validateStep2 = () => {
    if (!reg.title.trim()) return 'Professional title is required.';
    if (!reg.category) return 'Please select a category.';
    if (!reg.rate || isNaN(reg.rate) || Number(reg.rate) < 1) return 'Enter a valid hourly rate.';
    if (reg.availability.length === 0) return 'Select at least one available day.';
    if (reg.slots.length === 0) return 'Select at least one time slot.';
    return '';
  };

  const handleNext = () => {
    if (step === 1) {
      const err = validateStep1();
      if (err) { setFormError(err); return; }
    }
    setFormError('');
    setStep((s) => s + 1);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (role === 'expert') {
      const err = validateStep2();
      if (err) { setFormError(err); return; }
    }
    dispatch(loginStart());
    try {
      const payload = {
        name: reg.name.trim(),
        email: reg.email.trim(),
        password: reg.password,
        role,
        ...(role === 'expert' && {
          title: reg.title.trim(),
          category: reg.category,
          rate: Number(reg.rate),
          bio: reg.bio.trim(),
          expertise: reg.expertise.split(',').map((s) => s.trim()).filter(Boolean),
          experience: reg.experience,
          location: reg.location.trim(),
          languages: reg.languages.split(',').map((s) => s.trim()).filter(Boolean),
          availability: reg.availability,
          slots: reg.slots,
        }),
      };
      const data = await api.register(payload);
      dispatch(loginSuccess(data));
      navigate(data.user.role === 'expert' ? '/expert' : '/');
    } catch (err) {
      dispatch(loginFailure(err.message));
      setStep(role === 'expert' ? 2 : 1); // go back to relevant step on error
    }
  };

  const resetRegister = () => {
    setStep(0); setRole(''); setFormError('');
    dispatch(clearError());
  };

  console.log('LoginPage returning JSX, mode:', mode, 'step:', step);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'linear-gradient(135deg, #041627 0%, #0b1c30 40%, #1a3a5c 100%)' }}>
      {/* Branding panel */}
      <div className="hide-mobile" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '64px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 56 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={24} color="white" />
          </div>
          <span style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 26, color: 'white' }}>ExpertSync</span>
        </div>
        <h1 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 46, lineHeight: '58px', color: 'white', marginBottom: 20 }}>
          Connect with world-class <span style={{ color: '#7bb3e0' }}>experts</span>
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.7, color: 'rgba(255,255,255,0.65)', marginBottom: 48 }}>
          Book 1-on-1 sessions with vetted professionals — or list your expertise and grow your practice.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {[
            ['🎯', '500+ verified experts across 6 categories'],
            ['⚡', 'Instant booking with real-time availability'],
            ['🔒', 'Secure, confidential sessions guaranteed'],
          ].map(([icon, text]) => (
            <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ fontSize: 22 }}>{icon}</span>
              <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 15 }}>{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Form panel */}
      <div style={{ width: '100%', maxWidth: 500, background: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '48px 40px', boxShadow: '0 0 80px rgba(0,0,0,0.4)', overflowY: 'auto' }}>
        {/* Logo mobile */}
        <div className="hide-desktop" style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32 }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={18} color="white" />
          </div>
          <span style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 20 }}>ExpertSync</span>
        </div>

        {/* Global error */}
        {(error || formError) && (
          <div style={{ background: '#ffdad6', border: '1px solid #ba1a1a', borderRadius: 8, padding: '10px 14px', marginBottom: 20, fontSize: 14, color: '#93000a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{error || formError}</span>
            <button onClick={() => { dispatch(clearError()); setFormError(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#93000a', fontSize: 20, lineHeight: 1, marginLeft: 8 }}>×</button>
          </div>
        )}

        {/* ─── LOGIN ─────────────────────────────────── */}
        {mode === 'login' && (
          <>
            <h2 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 28, color: 'var(--primary-container)', marginBottom: 6 }}>Welcome back</h2>
            <p style={{ color: 'var(--on-surface-variant)', marginBottom: 28, fontSize: 15 }}>Sign in to continue to ExpertSync.</p>
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Email address</label>
                <input className="input" type="email" required placeholder="you@example.com" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <input className="input" type={showPw ? 'text' : 'password'} required placeholder="••••••••" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} style={{ paddingRight: 44 }} />
                  <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--outline)', display: 'flex' }}>
                    {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: 4 }}>
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
            <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--on-surface-variant)' }}>
              Don't have an account?{' '}
              <button onClick={() => { setMode('register'); resetRegister(); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--secondary)', fontWeight: 600, fontSize: 14 }}>
                Create one →
              </button>
            </p>
          </>
        )}

        {/* ─── REGISTER — Step 0: Choose role ─────────── */}
        {mode === 'register' && step === 0 && (
          <>
            <h2 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 28, color: 'var(--primary-container)', marginBottom: 6 }}>Join ExpertSync</h2>
            <p style={{ color: 'var(--on-surface-variant)', marginBottom: 32, fontSize: 15 }}>I want to join as a…</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 32 }}>
              {[
                { r: 'client', icon: User, label: 'Client', desc: 'Book sessions with experts' },
                { r: 'expert', icon: Briefcase, label: 'Expert', desc: 'List your expertise & get booked' },
              ].map(({ r, icon: Icon, label, desc }) => (
                <button key={r} onClick={() => { setRole(r); setStep(1); }}
                  style={{ padding: '24px 16px', border: '2px solid var(--outline-variant)', borderRadius: 12, background: 'white', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, transition: 'all 0.15s' }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--secondary)'; e.currentTarget.style.background = 'rgba(4,83,205,0.04)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--outline-variant)'; e.currentTarget.style.background = 'white'; }}>
                  <div style={{ width: 52, height: 52, borderRadius: 12, background: 'var(--surface-container)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={24} color="var(--secondary)" />
                  </div>
                  <div>
                    <div style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 16 }}>{label}</div>
                    <div style={{ fontSize: 12, color: 'var(--on-surface-variant)', marginTop: 3 }}>{desc}</div>
                  </div>
                </button>
              ))}
            </div>
            <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--on-surface-variant)' }}>
              Already have an account?{' '}
              <button onClick={() => setMode('login')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--secondary)', fontWeight: 600, fontSize: 14 }}>Sign In</button>
            </p>
          </>
        )}

        {/* ─── REGISTER — Step 1: Account Info ─────────── */}
        {mode === 'register' && step === 1 && (
          <>
            <button onClick={() => setStep(0)} className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start', marginBottom: 16, padding: '6px 0', color: 'var(--on-surface-variant)', gap: 4 }}>
              <ChevronLeft size={16} /> Back
            </button>
            <Step current={1} total={role === 'expert' ? 2 : 1} label={role === 'expert' ? 'Step 1 of 2' : 'Step 1 of 1'} />
            <h2 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 24, marginBottom: 4 }}>Account Details</h2>
            <p style={{ color: 'var(--on-surface-variant)', marginBottom: 24, fontSize: 14 }}>
              {role === 'expert' ? 'First, create your account.' : 'Create your ExpertSync account.'}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="input" type="text" placeholder="Your full name" value={reg.name} onChange={set('name')} />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="input" type="email" placeholder="you@example.com" value={reg.email} onChange={set('email')} />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <input className="input" type={showPw ? 'text' : 'password'} placeholder="Min 6 characters" value={reg.password} onChange={set('password')} style={{ paddingRight: 44 }} />
                  <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--outline)', display: 'flex' }}>
                    {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>
            <div style={{ marginTop: 24 }}>
              {role === 'expert' ? (
                <button className="btn btn-primary btn-full btn-lg" onClick={handleNext} disabled={loading}>
                  Next: Expert Profile <ChevronRight size={16} />
                </button>
              ) : (
                <button className="btn btn-primary btn-full btn-lg" onClick={handleRegister} disabled={loading}>
                  {loading ? 'Creating account…' : 'Create Account'}
                </button>
              )}
            </div>
          </>
        )}

        {/* ─── REGISTER — Step 2: Expert Profile ──────── */}
        {mode === 'register' && step === 2 && role === 'expert' && (
          <>
            <button onClick={() => setStep(1)} className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start', marginBottom: 16, padding: '6px 0', color: 'var(--on-surface-variant)', gap: 4 }}>
              <ChevronLeft size={16} /> Back
            </button>
            <Step current={2} total={2} label="Step 2 of 2" />
            <h2 style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 24, marginBottom: 4 }}>Expert Profile</h2>
            <p style={{ color: 'var(--on-surface-variant)', marginBottom: 20, fontSize: 14 }}>Tell clients about your expertise.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxHeight: '55vh', overflowY: 'auto', paddingRight: 4 }}>
              <div className="form-group">
                <label className="form-label">Professional Title *</label>
                <input className="input" placeholder="e.g. Senior Corporate Attorney" value={reg.title} onChange={set('title')} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select className="input" value={reg.category} onChange={set('category')}>
                    <option value="">Select…</option>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Rate / session ($) *</label>
                  <input className="input" type="number" min="1" placeholder="e.g. 250" value={reg.rate} onChange={set('rate')} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Short Bio</label>
                <textarea className="input" rows={3} placeholder="Tell clients about your background…" value={reg.bio} onChange={set('bio')} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Experience</label>
                  <input className="input" placeholder="e.g. 10 years" value={reg.experience} onChange={set('experience')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input className="input" placeholder="e.g. New York, NY" value={reg.location} onChange={set('location')} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Areas of Expertise (comma-separated)</label>
                <input className="input" placeholder="e.g. M&A, Corporate Law, Contracts" value={reg.expertise} onChange={set('expertise')} />
              </div>
              <div className="form-group">
                <label className="form-label">Languages (comma-separated)</label>
                <input className="input" placeholder="e.g. English, Spanish" value={reg.languages} onChange={set('languages')} />
              </div>
              <div className="form-group">
                <label className="form-label">Available Days *</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                  {DAYS.map((day) => (
                    <button key={day} type="button" onClick={() => toggleDay(day)}
                      style={{ padding: '6px 12px', borderRadius: 6, border: '1.5px solid', borderColor: reg.availability.includes(day) ? 'var(--secondary)' : 'var(--outline-variant)', background: reg.availability.includes(day) ? 'var(--secondary)' : 'white', color: reg.availability.includes(day) ? 'white' : 'var(--on-surface)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                      {day}
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Available Time Slots *</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginTop: 4 }}>
                  {SLOT_OPTIONS.map((slot) => (
                    <button key={slot} type="button" onClick={() => toggleSlot(slot)}
                      style={{ padding: '6px 4px', borderRadius: 6, border: '1.5px solid', borderColor: reg.slots.includes(slot) ? 'var(--secondary)' : 'var(--outline-variant)', background: reg.slots.includes(slot) ? 'var(--secondary)' : 'white', color: reg.slots.includes(slot) ? 'white' : 'var(--on-surface)', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <button className="btn btn-primary btn-full btn-lg" style={{ marginTop: 20 }} onClick={handleRegister} disabled={loading}>
              {loading ? 'Creating profile…' : 'Complete Registration'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
