import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import { Zap, Menu, X, ChevronDown, LogOut, Calendar } from 'lucide-react';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useSelector(s => s.auth);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const navLinks = [
    { to: '/', label: 'Browse Experts' },
  ];
  
  if (isAuthenticated && user?.role === 'client') {
    navLinks.push({ to: '/bookings', label: 'My Bookings' });
  }

  return (
    <>
      <header style={{
        background: 'white', borderBottom: '1px solid var(--outline-variant)',
        position: 'sticky', top: 0, zIndex: 100, boxShadow: 'var(--shadow-sm)',
      }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', height: 64, gap: 24 }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--primary-container)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={18} color="white" />
            </div>
            <span style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 18, color: 'var(--primary-container)' }}>ExpertSync</span>
          </Link>

          {/* Nav links */}
          <nav style={{ display: 'flex', gap: 4, flex: 1 }} className="hide-mobile">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to}
                style={{
                  padding: '8px 14px', borderRadius: 6, textDecoration: 'none',
                  fontSize: 14, fontWeight: 500, transition: 'all 0.15s',
                  color: location.pathname === link.to ? 'var(--secondary)' : 'var(--on-surface-variant)',
                  background: location.pathname === link.to ? 'rgba(4,83,205,0.08)' : 'transparent',
                }}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
            {isAuthenticated ? (
              <div style={{ position: 'relative' }}>
                <button onClick={() => setProfileOpen(!profileOpen)}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 8, border: '1px solid var(--outline-variant)', background: 'white', cursor: 'pointer', transition: 'all 0.15s' }}>
                  <div className="avatar avatar-sm" style={{ background: 'var(--secondary)', fontSize: 13 }}>
                    {user?.avatar || 'U'}
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--on-surface)' }} className="hide-mobile">{user?.name?.split(' ')[0]}</span>
                  <ChevronDown size={14} color="var(--outline)" />
                </button>
                {profileOpen && (
                  <div style={{
                    position: 'absolute', right: 0, top: 'calc(100% + 8px)',
                    background: 'white', borderRadius: 10, border: '1px solid var(--outline-variant)',
                    boxShadow: 'var(--shadow-xl)', minWidth: 200, overflow: 'hidden', zIndex: 200,
                    animation: 'fadeInUp 0.15s ease',
                  }}>
                    <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--outline-variant)', background: 'var(--surface-container)' }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{user?.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--on-surface-variant)', marginTop: 2 }}>{user?.email}</div>
                    </div>
                    {user?.role === 'client' && (
                      <Link to="/bookings" onClick={() => setProfileOpen(false)}
                        style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 16px', textDecoration: 'none', color: 'var(--on-surface)', fontSize: 14 }}>
                        <Calendar size={15} /> My Bookings
                      </Link>
                    )}
                    {user?.role === 'expert' && (
                      <Link to="/expert" onClick={() => setProfileOpen(false)}
                        style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 16px', textDecoration: 'none', color: 'var(--on-surface)', fontSize: 14 }}>
                        <Zap size={15} /> Expert Dashboard
                      </Link>
                    )}
                    <button onClick={handleLogout}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 16px', width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--error)', fontSize: 14, borderTop: '1px solid var(--outline-variant)' }}>
                      <LogOut size={15} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 8 }} className="hide-mobile">
                <Link to="/login" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: 14 }}>Log In</Link>
                <Link to="/login" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: 14 }}>Sign Up</Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button onClick={() => setMenuOpen(!menuOpen)} className="hide-desktop"
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8 }}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {menuOpen && (
          <div style={{ background: 'white', borderTop: '1px solid var(--outline-variant)', padding: '12px 16px' }} className="hide-desktop">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
                style={{ display: 'block', padding: '10px 12px', borderRadius: 6, textDecoration: 'none', fontSize: 15, color: 'var(--on-surface)', marginBottom: 4 }}>
                {link.label}
              </Link>
            ))}
            {!isAuthenticated && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--outline-variant)' }}>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>Log In</Link>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Sign Up</Link>
              </div>
            )}
          </div>
        )}
      </header>
      {/* Click outside to close profile */}
      {profileOpen && <div onClick={() => setProfileOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 99 }} />}
    </>
  );
}
