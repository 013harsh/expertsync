import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import { Zap, LayoutDashboard, Calendar, Bell, Menu, X, LogOut, ChevronRight, TrendingUp } from 'lucide-react';

const navItems = [
  { to: '/expert', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/expert/sessions', icon: Calendar, label: 'Session Management' },
  { to: '/expert/notifications', icon: Bell, label: 'Notifications' },
];

export default function ExpertLayout({ children }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector(s => s.auth);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const Sidebar = ({ mobile = false }) => (
    <aside style={{
      width: mobile ? '100%' : 240,
      background: 'var(--primary-container)',
      display: 'flex', flexDirection: 'column',
      minHeight: mobile ? 'auto' : '100vh',
      position: mobile ? 'relative' : 'fixed',
      top: 0, left: 0, bottom: 0,
      zIndex: mobile ? 'auto' : 50,
    }}>
      {/* Logo */}
      <div style={{ padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <Link to="/expert" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={18} color="white" />
          </div>
          <span style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 18, color: 'white' }}>ExpertSync</span>
        </Link>
      </div>

      {/* Profile summary */}
      <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="avatar avatar-md" style={{ background: 'var(--secondary)', fontSize: 16 }}>
            {user?.avatar || 'E'}
          </div>
          <div>
            <div style={{ color: 'white', fontWeight: 600, fontSize: 14 }}>{user?.name}</div>
            <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>{user?.title || 'Expert'}</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '12px 10px' }}>
        {navItems.map(({ to, icon: Icon, label }) => {
          const isActive = location.pathname === to;
          return (
            <Link key={to} to={to} onClick={() => setSidebarOpen(false)}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '11px 14px', borderRadius: 8, marginBottom: 4,
                textDecoration: 'none', transition: 'all 0.15s',
                background: isActive ? 'rgba(255,255,255,0.15)' : 'transparent',
                color: isActive ? 'white' : 'rgba(255,255,255,0.7)',
                fontWeight: isActive ? 600 : 400, fontSize: 14,
              }}>
              <Icon size={18} />
              {label}
              {isActive && <ChevronRight size={14} style={{ marginLeft: 'auto' }} />}
            </Link>
          );
        })}
      </nav>

      {/* Bottom sign out */}
      <div style={{ padding: '16px 10px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <button onClick={handleLogout}
          style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', width: '100%', borderRadius: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>
          <LogOut size={18} /> Sign Out
        </button>
      </div>
    </aside>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Desktop sidebar */}
      <div className="hide-mobile" style={{ width: 240, flexShrink: 0 }}>
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="hide-desktop" style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex' }}>
          <div style={{ flex: 1, background: 'rgba(0,0,0,0.5)' }} onClick={() => setSidebarOpen(false)} />
          <div style={{ width: 240 }}>
            <Sidebar mobile />
          </div>
        </div>
      )}

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--background)', minWidth: 0 }}>
        {/* Mobile topbar */}
        <div className="hide-desktop" style={{ display: 'flex', alignItems: 'center', padding: '0 16px', height: 56, background: 'white', borderBottom: '1px solid var(--outline-variant)', boxShadow: 'var(--shadow-sm)' }}>
          <button onClick={() => setSidebarOpen(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8 }}>
            <Menu size={22} />
          </button>
          <span style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 16, marginLeft: 8 }}>ExpertSync</span>
        </div>

        <main style={{ flex: 1, padding: 'var(--sp-lg)' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
