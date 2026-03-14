import { useState } from 'react';
import { getUser, logout } from './storage';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Encoder from './pages/Encoder';
import CurrentAffairs from './pages/CurrentAffairs';
import SelfTest from './pages/SelfTest';
import Tracker from './pages/Tracker';

const NAV = [
  { id: 'dashboard', label: 'COMMAND', icon: '⬡' },
  { id: 'encoder', label: 'ENCODER', icon: '◈' },
  { id: 'tracker', label: 'TRACKER', icon: '▦' },
  { id: 'currentaffairs', label: 'INTEL', icon: '◎' },
  { id: 'selftest', label: 'TEST', icon: '◆' },
];

export default function App() {
  const [user, setUser] = useState(getUser());
  const [module, setModule] = useState('dashboard');
  const [navCollapsed, setNavCollapsed] = useState(false);
  if (!user) return <Login onLogin={setUser} />;
  const handleLogout = () => { logout(); setUser(null); };
  const navW = navCollapsed ? 64 : 200;
  const renderModule = () => {
    switch (module) {
      case 'dashboard': return <Dashboard user={user} setModule={setModule} />;
      case 'encoder': return <Encoder user={user} />;
      case 'currentaffairs': return <CurrentAffairs user={user} />;
      case 'selftest': return <SelfTest user={user} />;
      case 'tracker': return <Tracker user={user} />;
      default: return <Dashboard user={user} setModule={setModule} />;
    }
  };
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <nav style={{ width: navW, background: '#0d0d14', borderRight: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', transition: 'width 0.3s', flexShrink: 0, position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 100, overflow: 'hidden' }}>
        <div style={{ padding: '20px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }} onClick={() => setNavCollapsed(c => !c)}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: '#fbbf24', letterSpacing: 3, flexShrink: 0 }}>{navCollapsed ? '◈' : 'UPSC'}</span>
          {!navCollapsed && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#dc2626', letterSpacing: 2 }}>INTEL</span>}
        </div>
        <div style={{ flex: 1, padding: '16px 8px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {NAV.map(n => (
            <button key={n.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px', color: module === n.id ? '#fff' : 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: 2, background: module === n.id ? 'rgba(220,38,38,0.15)' : 'transparent', borderLeft: module === n.id ? '2px solid #dc2626' : '2px solid transparent', transition: 'all 0.2s', cursor: 'pointer', border: 'none', textAlign: 'left', whiteSpace: 'nowrap', overflow: 'hidden' }} onClick={() => setModule(n.id)}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>{n.icon}</span>
              {!navCollapsed && <span>{n.label}</span>}
            </button>
          ))}
        </div>
        <div style={{ padding: '16px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {!navCollapsed && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#fbbf24', letterSpacing: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 120 }}>{user.name.split(' ')[0].toUpperCase()}</span>}
          <button onClick={handleLogout} style={{ color: 'rgba(255,255,255,0.3)', fontSize: 18, cursor: 'pointer', flexShrink: 0, background: 'none', border: 'none' }} title="Logout">⏻</button>
        </div>
      </nav>
      <main style={{ flex: 1, marginLeft: navW, transition: 'margin-left 0.3s', minHeight: '100vh' }}>
        {renderModule()}
      </main>
    </div>
  );
}
