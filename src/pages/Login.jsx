import { useState } from 'react';
import { loginUser, registerUser, setUser } from '../storage';

export default function Login({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = () => {
    setError('');
    if (!form.email || !form.password) return setError('Fill all fields.');
    setLoading(true);
    setTimeout(() => {
      if (mode === 'login') {
        const user = loginUser(form.email, form.password);
        if (!user) { setError('Invalid credentials.'); setLoading(false); return; }
        setUser(user); onLogin(user);
      } else {
        if (!form.name) return setError('Enter your name.');
        const user = registerUser(form.name, form.email, form.password);
        if (!user) { setError('Email already registered.'); setLoading(false); return; }
        setUser(user); onLogin(user);
      }
      setLoading(false);
    }, 600);
  };

  return (
    <div style={styles.root}>
      <div style={styles.bg} />
      <div style={styles.grid} />
      <div style={styles.card}>
        <div style={styles.badge}>CLASSIFIED</div>
        <h1 style={styles.title}>UPSC<br /><span style={styles.titleAccent}>INTELLIGENCE</span><br />ENGINE</h1>
        <p style={styles.sub}>Adversarial Preparation System</p>
        <div style={styles.divider} />
        <div style={styles.tabs}>
          {['login','register'].map(m => (
            <button key={m} style={{ ...styles.tab, ...(mode===m ? styles.tabActive : {}) }} onClick={() => { setMode(m); setError(''); }}>
              {m === 'login' ? 'SIGN IN' : 'REGISTER'}
            </button>
          ))}
        </div>
        {mode === 'register' && (
          <input style={styles.input} name="name" placeholder="Full Name" value={form.name} onChange={handle} />
        )}
        <input style={styles.input} name="email" placeholder="Email Address" type="email" value={form.email} onChange={handle} />
        <input style={styles.input} name="password" placeholder="Password" type="password" value={form.password} onChange={handle} onKeyDown={e => e.key==='Enter' && submit()} />
        {error && <div style={styles.error}>{error}</div>}
        <button style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }} onClick={submit} disabled={loading}>
          {loading ? 'AUTHENTICATING...' : mode === 'login' ? 'ACCESS SYSTEM' : 'CREATE ACCOUNT'}
        </button>
        <p style={styles.hint}>
          {mode === 'login' ? "New operative? " : "Already registered? "}
          <span style={styles.link} onClick={() => { setMode(mode==='login'?'register':'login'); setError(''); }}>
            {mode === 'login' ? 'Register here' : 'Sign in'}
          </span>
        </p>
        <div style={styles.footer}>
          <span style={styles.footerTag}>15-YEAR PYQ FORENSICS</span>
          <span style={styles.footerTag}>11 TRAP PATTERNS</span>
          <span style={styles.footerTag}>ADVERSARIAL ENCODING</span>
        </div>
      </div>
    </div>
  );
}

const styles = {
  root: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0f', position: 'relative', overflow: 'hidden' },
  bg: { position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(220,38,38,0.15) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(251,191,36,0.08) 0%, transparent 50%)' },
  grid: { position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '40px 40px' },
  card: { position: 'relative', zIndex: 1, width: '100%', maxWidth: 420, padding: '48px 40px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)' },
  badge: { display: 'inline-block', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: 4, color: '#dc2626', border: '1px solid #dc2626', padding: '3px 10px', marginBottom: 24 },
  title: { fontFamily: 'var(--font-display)', fontSize: 52, lineHeight: 0.95, color: '#fff', letterSpacing: 2, marginBottom: 8 },
  titleAccent: { color: '#fbbf24' },
  sub: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'rgba(255,255,255,0.4)', letterSpacing: 3, marginBottom: 32 },
  divider: { height: 1, background: 'linear-gradient(90deg, #dc2626, transparent)', marginBottom: 32 },
  tabs: { display: 'flex', gap: 0, marginBottom: 24, border: '1px solid rgba(255,255,255,0.1)' },
  tab: { flex: 1, padding: '10px', fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: 2, color: 'rgba(255,255,255,0.4)', transition: 'all 0.2s' },
  tabActive: { background: '#dc2626', color: '#fff' },
  input: { width: '100%', padding: '14px 16px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: 14, marginBottom: 12, outline: 'none', fontFamily: 'var(--font-body)', transition: 'border-color 0.2s' },
  error: { fontFamily: 'var(--font-mono)', fontSize: 11, color: '#dc2626', marginBottom: 12, letterSpacing: 1 },
  btn: { width: '100%', padding: '16px', background: 'linear-gradient(135deg, #dc2626, #b91c1c)', color: '#fff', fontFamily: 'var(--font-mono)', fontSize: 13, letterSpacing: 3, marginTop: 4, marginBottom: 16, transition: 'transform 0.1s' },
  hint: { textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'rgba(255,255,255,0.3)', marginBottom: 32 },
  link: { color: '#fbbf24', cursor: 'pointer' },
  footer: { display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  footerTag: { fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: 2, color: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.1)', padding: '3px 8px' }
};
