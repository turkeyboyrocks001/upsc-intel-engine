import { getTopics } from '../storage';

const SUBJECTS = ['Polity', 'Economy', 'History', 'Geography', 'Environment', 'Science & Tech'];

export default function Dashboard({ user, setModule }) {
  const topics = getTopics(user.id);
  const total = topics.length;
  const passed = topics.filter(t => t.testResult === 'pass').length;
  const failed = topics.filter(t => t.testResult === 'fail').length;
  const pending = topics.filter(t => !t.testResult).length;
  const score = total > 0 ? Math.round((passed / total) * 100) : 0;

  const bySubject = SUBJECTS.map(s => ({
    name: s,
    count: topics.filter(t => t.subject === s).length,
    passed: topics.filter(t => t.subject === s && t.testResult === 'pass').length,
  }));

  const needsRevision = topics.filter(t => {
    if (!t.encodedAt) return false;
    const d = new Date(t.encodedAt);
    d.setDate(d.getDate() + 3);
    return d <= new Date() && t.testResult !== 'pass';
  });

  const daysToExam = Math.ceil((new Date('2026-05-24') - new Date()) / (1000*60*60*24));

  return (
    <div style={styles.root}>
      <div style={styles.bg} />
      <div style={styles.header}>
        <div>
          <div style={styles.greeting}>WELCOME BACK, <span style={styles.name}>{user.name.toUpperCase()}</span></div>
          <div style={styles.sub}>Your preparation intelligence overview</div>
        </div>
        <div style={styles.examTimer}>
          <div style={styles.timerNum}>{daysToExam}</div>
          <div style={styles.timerLabel}>DAYS TO EXAM</div>
          <div style={styles.timerDate}>MAY 24, 2026</div>
        </div>
      </div>

      {/* Stat cards */}
      <div style={styles.statsRow}>
        {[
          { label: 'TOPICS ENCODED', value: total, color: '#fbbf24', icon: '◈' },
          { label: 'TESTS PASSED', value: passed, color: '#10b981', icon: '✓' },
          { label: 'NEEDS REVISION', value: needsRevision.length, color: '#dc2626', icon: '⚠' },
          { label: 'READINESS SCORE', value: `${score}%`, color: '#818cf8', icon: '◎' },
        ].map(s => (
          <div key={s.label} style={{ ...styles.statCard, borderTop: `3px solid ${s.color}` }}>
            <div style={{ ...styles.statIcon, color: s.color }}>{s.icon}</div>
            <div style={{ ...styles.statVal, color: s.color }}>{s.value}</div>
            <div style={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={styles.grid2}>
        {/* Subject coverage */}
        <div style={styles.panel}>
          <div style={styles.panelTitle}>SUBJECT COVERAGE</div>
          <div style={styles.subjectList}>
            {bySubject.map(s => (
              <div key={s.name} style={styles.subjectRow}>
                <div style={styles.subjectName}>{s.name}</div>
                <div style={styles.barOuter}>
                  <div style={{ ...styles.barInner, width: `${Math.min((s.count / 15) * 100, 100)}%` }} />
                </div>
                <div style={styles.subjectCount}>{s.count}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Revision due + quick actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={styles.panel}>
            <div style={styles.panelTitle}>⚠ REVISION DUE ({needsRevision.length})</div>
            {needsRevision.length === 0 ? (
              <div style={styles.empty}>All topics up to date. Keep encoding.</div>
            ) : (
              <div style={styles.revList}>
                {needsRevision.slice(0, 4).map(t => (
                  <div key={t.id} style={styles.revItem}>
                    <span style={styles.revDot} />
                    <span style={styles.revTopic}>{t.topic}</span>
                    <span style={styles.revSubject}>{t.subject}</span>
                  </div>
                ))}
                {needsRevision.length > 4 && <div style={styles.more}>+{needsRevision.length - 4} more</div>}
              </div>
            )}
          </div>

          <div style={styles.panel}>
            <div style={styles.panelTitle}>QUICK ACTIONS</div>
            <div style={styles.actionGrid}>
              {[
                { label: 'ENCODE NEW TOPIC', mod: 'encoder', color: '#fbbf24' },
                { label: 'VIEW TRACKER', mod: 'tracker', color: '#10b981' },
                { label: 'CURRENT INTEL', mod: 'currentaffairs', color: '#dc2626' },
                { label: 'START SELF TEST', mod: 'selftest', color: '#818cf8' },
              ].map(a => (
                <button key={a.mod} style={{ ...styles.actionBtn, borderColor: a.color, color: a.color }} onClick={() => setModule(a.mod)}>
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent topics */}
      {topics.length > 0 && (
        <div style={{ ...styles.panel, marginTop: 20 }}>
          <div style={styles.panelTitle}>RECENTLY ENCODED</div>
          <div style={styles.recentGrid}>
            {topics.slice(0, 6).map(t => (
              <div key={t.id} style={styles.recentCard}>
                <div style={styles.recentSubject}>{t.subject}</div>
                <div style={styles.recentTopic}>{t.topic}</div>
                <div style={{ ...styles.recentStatus, color: t.testResult === 'pass' ? '#10b981' : t.testResult === 'fail' ? '#dc2626' : '#fbbf24' }}>
                  {t.testResult === 'pass' ? '✓ PASSED' : t.testResult === 'fail' ? '✗ FAILED' : '○ PENDING'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  root: { minHeight: '100vh', background: '#0a0a0f', padding: '40px', position: 'relative', overflowY: 'auto' },
  bg: { position: 'fixed', inset: 0, background: 'radial-gradient(ellipse 70% 50% at 20% 20%, rgba(251,191,36,0.05) 0%, transparent 50%), radial-gradient(ellipse 50% 40% at 80% 80%, rgba(129,140,248,0.05) 0%, transparent 50%)', pointerEvents: 'none' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 40 },
  greeting: { fontFamily: 'var(--font-mono)', fontSize: 13, color: 'rgba(255,255,255,0.5)', letterSpacing: 3, marginBottom: 8 },
  name: { color: '#fbbf24' },
  sub: { fontFamily: 'var(--font-display)', fontSize: 36, color: '#fff', letterSpacing: 2 },
  examTimer: { textAlign: 'right', background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.3)', padding: '20px 28px' },
  timerNum: { fontFamily: 'var(--font-display)', fontSize: 56, color: '#dc2626', lineHeight: 1 },
  timerLabel: { fontFamily: 'var(--font-mono)', fontSize: 10, color: 'rgba(255,255,255,0.4)', letterSpacing: 3, marginTop: 4 },
  timerDate: { fontFamily: 'var(--font-mono)', fontSize: 11, color: '#fbbf24', letterSpacing: 2, marginTop: 4 },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 },
  statCard: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', padding: '24px 20px' },
  statIcon: { fontSize: 20, marginBottom: 12 },
  statVal: { fontFamily: 'var(--font-display)', fontSize: 48, lineHeight: 1, marginBottom: 8 },
  statLabel: { fontFamily: 'var(--font-mono)', fontSize: 10, color: 'rgba(255,255,255,0.4)', letterSpacing: 2 },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 },
  panel: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', padding: '24px' },
  panelTitle: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'rgba(255,255,255,0.4)', letterSpacing: 3, marginBottom: 20 },
  subjectList: { display: 'flex', flexDirection: 'column', gap: 14 },
  subjectRow: { display: 'flex', alignItems: 'center', gap: 12 },
  subjectName: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'rgba(255,255,255,0.6)', width: 100, flexShrink: 0 },
  barOuter: { flex: 1, height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 2 },
  barInner: { height: '100%', background: 'linear-gradient(90deg, #fbbf24, #dc2626)', borderRadius: 2, transition: 'width 0.5s' },
  subjectCount: { fontFamily: 'var(--font-mono)', fontSize: 12, color: '#fbbf24', width: 24, textAlign: 'right' },
  empty: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'rgba(255,255,255,0.2)', fontStyle: 'italic' },
  revList: { display: 'flex', flexDirection: 'column', gap: 10 },
  revItem: { display: 'flex', alignItems: 'center', gap: 10 },
  revDot: { width: 6, height: 6, borderRadius: '50%', background: '#dc2626', flexShrink: 0 },
  revTopic: { fontFamily: 'var(--font-body)', fontSize: 13, color: '#fff', flex: 1 },
  revSubject: { fontFamily: 'var(--font-mono)', fontSize: 10, color: 'rgba(255,255,255,0.3)', letterSpacing: 1 },
  more: { fontFamily: 'var(--font-mono)', fontSize: 10, color: '#dc2626', letterSpacing: 1 },
  actionGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
  actionBtn: { padding: '12px 8px', background: 'transparent', border: '1px solid', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: 1, transition: 'all 0.2s' },
  recentGrid: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12 },
  recentCard: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', padding: '16px 12px' },
  recentSubject: { fontFamily: 'var(--font-mono)', fontSize: 9, color: '#fbbf24', letterSpacing: 2, marginBottom: 8 },
  recentTopic: { fontFamily: 'var(--font-body)', fontSize: 12, color: '#fff', marginBottom: 12, lineHeight: 1.4 },
  recentStatus: { fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: 1 },
};
