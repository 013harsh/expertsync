import { Zap } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function ClientLayout({ children }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--background)' }}>
      <Navbar />

      <main style={{ flex: 1 }}>{children}</main>

      {/* Footer */}
      <footer style={{ background: 'var(--primary-container)', color: 'rgba(255,255,255,0.7)', padding: '32px 0', marginTop: 'auto' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Zap size={18} color="white" />
            <span style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 16, color: 'white' }}>ExpertSync</span>
          </div>
          <p style={{ fontSize: 13 }}>© 2026 ExpertSync. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
