import { useState } from 'react';
import { logout } from '../storage';

const NAV = [
  { id: 'dashboard', label: 'COMMAND', icon: '⬡', desc: 'Overview' },
  { id: 'encoder', label: 'ENCODER', icon: '◈', desc: 'Encode Topic' },
  { id: 'tracker', label: 'TRACKER', icon: '▦', desc: 'Graph Paper' },
  { id: 'currentaffairs', label: 'INTEL', icon: '◎', desc: 'Current Affairs' },
  { id: 'selftest', label: 'TEST', icon: '◆', desc: 'Self Test' },
];

export default function Shell({ user, module, setModule, onLogout }) {
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); onLogout(); };

  return (
    <div style={styles.root}>
      <nav style={{ ...styles.nav, width: collapsed ? 64 : 200 }}>
        <div style={styles.navTop}>
          <div style={styles.logo} onClick={() => setCollapsed(c => !c)}>
            {collapsed ? '◈' : <><span style={styles.logoText}>UPSC</span><span style={styles.logoBadge}>INTEL</span></>}
          </div>
        </div>
        <div style={styles.navItems}>
          {NAV.map(n => (
            <button key={n.id} style={{ ...styles.navItem, ...(module===n.id ? styles.navActive : {}) }} onClick={() => setModule(n.id)}>
              <span style={styles.navIcon}>{n.icon}</span>
              {!collapsed && <span style={styles.navLabel}>{n.label}</span>}
            </button>
          ))}
        </div>
        <div style={styles.navBottom}>
          {!collapsed && <div style={styles.userBadge}>{user.name.split(' ')[0].toUpperCase()}</div>}
          <button style={styles.logoutBtn} onClick={handleLogout} title="Logout">⏻</button>
        </div>
      </nav>
      <main style={styles.main}>
        {/* module content injected here */}
      </main>
    </div>
  );
}

const styles = {
  root: { display: 'flex', minHeight: '100vh', background: '#0a0a0f' },
  nav: { background: '#0d0d14', borderRight: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', transition: 'width 0.3s', flexShrink: 0, position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 100 },
  navTop: { padding: '24px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' },
  logo: { fontFamily: 'var(--font-display)', fontSize: 22, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, letterSpacing: 3 },
  logoText: { color: '#fbbf24' },
  logoBadge: { fontSize: 10, fontFamily: 'var(--font-mono)', color: '#dc2626', letterSpacing: 2 },
  navItems: { flex: 1, padding: '16px 8px', display: 'flex', flexDirection: 'column', gap: 4 },
  navItem: { display: 'flex', alignItems: 'center', gap: 12, padding: '12px 12px', color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: 2, transition: 'all 0.2s', borderRadius: 2 },
  navActive: { background: 'rgba(220,38,38,0.15)', color: '#fff', borderLeft: '2px solid #dc2626' },
  navIcon: { fontSize: 18, flexShrink: 0 },
  navLabel: {},
  navBottom: { padding: '16px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  userBadge: { fontFamily: 'var(--font-mono)', fontSize: 10, color: '#fbbf24', letterSpacing: 2 },
  logoutBtn: { color: 'rgba(255,255,255,0.3)', fontSize: 18, padding: 4 },
  main: { flex: 1 }
};
