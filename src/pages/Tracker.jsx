import { useState } from 'react';
import { getTopics, saveTopic } from '../storage';

const SUBJECTS = ['Polity', 'Economy', 'History', 'Geography', 'Environment', 'Science & Tech'];

export default function Tracker({ user }) {
  const [topics, setTopics] = useState(getTopics(user.id));
  const [filter, setFilter] = useState('all');

  const refresh = () => setTopics(getTopics(user.id));

  const updateStatus = (topicId, testResult) => {
    const t = topics.find(x => x.id === topicId);
    if (!t) return;
    const updated = { ...t, testResult };
    saveTopic(user.id, updated);
    refresh();
  };

  const filtered = filter === 'all' ? topics : filter === 'pass' ? topics.filter(t => t.testResult === 'pass') : filter === 'fail' ? topics.filter(t => t.testResult === 'fail') : topics.filter(t => !t.testResult);

  const total = topics.length;
  const passed = topics.filter(t => t.testResult === 'pass').length;
  const failed = topics.filter(t => t.testResult === 'fail').length;
  const pending = topics.filter(t => !t.testResult).length;

  return (
    <div style={styles.root}>
      <div style={styles.graphPaper} />
      <div style={styles.header}>
        <div style={styles.badge}>PREPARATION TRACKER</div>
        <h1 style={styles.title}>TOPIC REGISTRY</h1>
        <p style={styles.sub}>Complete record of all encoded topics</p>
      </div>

      {/* Summary stats */}
      <div style={styles.statsGrid}>
        {[
          { label: 'TOTAL ENCODED', val: total, color: '#1a1a1a' },
          { label: 'PASSED', val: passed, color: '#1a6600' },
          { label: 'FAILED', val: failed, color: '#660000' },
          { label: 'PENDING TEST', val: pending, color: '#664400' },
        ].map(s => (
          <div key={s.label} style={{ ...styles.statBox, borderTop: `4px solid ${s.color}` }}>
            <div style={{ ...styles.statVal, color: s.color }}>{s.val}</div>
            <div style={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Subject coverage grid */}
      <div style={styles.subjectSection}>
        <div style={styles.sectionTitle}>SUBJECT COVERAGE MAP</div>
        <div style={styles.subjectGrid}>
          {SUBJECTS.map(s => {
            const sTopics = topics.filter(t => t.subject === s);
            const sPassed = sTopics.filter(t => t.testResult === 'pass').length;
            return (
              <div key={s} style={styles.subjectBox}>
                <div style={styles.subjectName}>{s}</div>
                <div style={styles.subjectCount}>{sTopics.length}</div>
                <div style={styles.subjectBar}>
                  <div style={{ ...styles.subjectBarFill, width: `${Math.min((sTopics.length / 15) * 100, 100)}%` }} />
                </div>
                <div style={styles.subjectPassed}>{sPassed} passed</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter tabs */}
      <div style={styles.filterRow}>
        {[['all', 'ALL TOPICS'], ['pending', 'PENDING'], ['fail', 'FAILED'], ['pass', 'PASSED']].map(([val, label]) => (
          <button key={val} style={{ ...styles.filterBtn, ...(filter === val ? styles.filterActive : {}) }} onClick={() => setFilter(val)}>
            {label} ({val === 'all' ? total : val === 'pass' ? passed : val === 'fail' ? failed : pending})
          </button>
        ))}
      </div>

      {/* Topics table */}
      {topics.length === 0 ? (
        <div style={styles.empty}>No topics encoded yet. Start with the ENCODER module.</div>
      ) : (
        <div style={styles.table}>
          <div style={styles.tableHeader}>
            <div style={{ ...styles.th, width: 40 }}>#</div>
            <div style={{ ...styles.th, width: 120 }}>SUBJECT</div>
            <div style={{ ...styles.th, flex: 1 }}>TOPIC</div>
            <div style={{ ...styles.th, width: 120 }}>ENCODED</div>
            <div style={{ ...styles.th, width: 120 }}>REVISION DUE</div>
            <div style={{ ...styles.th, width: 120 }}>STATUS</div>
            <div style={{ ...styles.th, width: 100 }}>ACTION</div>
          </div>
          {filtered.map((t, i) => {
            const encodedDate = t.encodedAt ? new Date(t.encodedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—';
            const revDate = t.encodedAt ? (() => { const d = new Date(t.encodedAt); d.setDate(d.getDate() + 3); return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }); })() : '—';
            const isOverdue = t.encodedAt && (() => { const d = new Date(t.encodedAt); d.setDate(d.getDate() + 3); return d <= new Date() && t.testResult !== 'pass'; })();

            return (
              <div key={t.id} style={{ ...styles.tableRow, background: i % 2 === 0 ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.3)' }}>
                <div style={{ ...styles.td, width: 40 }}>{i + 1}</div>
                <div style={{ ...styles.td, width: 120 }}>
                  <span style={styles.subjectTag}>{t.subject}</span>
                </div>
                <div style={{ ...styles.td, flex: 1, fontWeight: 600 }}>{t.topic}</div>
                <div style={{ ...styles.td, width: 120 }}>{encodedDate}</div>
                <div style={{ ...styles.td, width: 120, color: isOverdue ? '#dc2626' : 'inherit' }}>
                  {isOverdue ? '⚠ OVERDUE' : revDate}
                </div>
                <div style={{ ...styles.td, width: 120 }}>
                  <span style={{ ...styles.statusBadge, background: t.testResult === 'pass' ? '#dcfce7' : t.testResult === 'fail' ? '#fee2e2' : '#fef9c3', color: t.testResult === 'pass' ? '#166534' : t.testResult === 'fail' ? '#991b1b' : '#854d0e' }}>
                    {t.testResult === 'pass' ? '✓ PASSED' : t.testResult === 'fail' ? '✗ FAILED' : '○ PENDING'}
                  </span>
                </div>
                <div style={{ ...styles.td, width: 100 }}>
                  <select style={styles.actionSelect} value={t.testResult || ''} onChange={e => updateStatus(t.id, e.target.value || null)}>
                    <option value="">Pending</option>
                    <option value="pass">Pass</option>
                    <option value="fail">Fail</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const styles = {
  root: { minHeight: '100vh', background: '#f8f6f0', position: 'relative', padding: '40px', overflowY: 'auto' },
  graphPaper: { position: 'fixed', inset: 0, backgroundImage: 'linear-gradient(rgba(0,80,160,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(0,80,160,0.08) 1px, transparent 1px)', backgroundSize: '24px 24px', pointerEvents: 'none' },
  header: { position: 'relative', zIndex: 1, marginBottom: 32 },
  badge: { fontFamily: 'var(--font-mono)', fontSize: 10, color: '#003388', border: '1px solid #003388', display: 'inline-block', padding: '3px 10px', letterSpacing: 4, marginBottom: 16 },
  title: { fontFamily: 'var(--font-display)', fontSize: 56, color: '#1a1a2e', letterSpacing: 4, lineHeight: 1 },
  sub: { fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: 2, marginTop: 8 },
  statsGrid: { position: 'relative', zIndex: 1, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 },
  statBox: { background: 'rgba(255,255,255,0.8)', padding: '20px', border: '1px solid rgba(0,0,0,0.1)' },
  statVal: { fontFamily: 'var(--font-display)', fontSize: 52, lineHeight: 1, marginBottom: 8 },
  statLabel: { fontFamily: 'var(--font-mono)', fontSize: 9, color: '#888', letterSpacing: 3 },
  subjectSection: { position: 'relative', zIndex: 1, background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(0,0,0,0.1)', padding: '24px', marginBottom: 24 },
  sectionTitle: { fontFamily: 'var(--font-mono)', fontSize: 10, color: '#003388', letterSpacing: 4, marginBottom: 20 },
  subjectGrid: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16 },
  subjectBox: { textAlign: 'center' },
  subjectName: { fontFamily: 'var(--font-mono)', fontSize: 9, color: '#888', letterSpacing: 1, marginBottom: 8 },
  subjectCount: { fontFamily: 'var(--font-display)', fontSize: 36, color: '#1a1a2e', lineHeight: 1, marginBottom: 8 },
  subjectBar: { height: 4, background: 'rgba(0,0,0,0.1)', borderRadius: 2, marginBottom: 6 },
  subjectBarFill: { height: '100%', background: '#003388', borderRadius: 2, transition: 'width 0.5s' },
  subjectPassed: { fontFamily: 'var(--font-mono)', fontSize: 9, color: '#166534' },
  filterRow: { position: 'relative', zIndex: 1, display: 'flex', gap: 0, marginBottom: 16, border: '1px solid rgba(0,0,0,0.1)', width: 'fit-content' },
  filterBtn: { padding: '10px 20px', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: 2, color: '#888', background: 'rgba(255,255,255,0.6)', transition: 'all 0.2s', border: 'none', cursor: 'pointer' },
  filterActive: { background: '#1a1a2e', color: '#fff' },
  empty: { fontFamily: 'var(--font-mono)', fontSize: 12, color: '#888', padding: '40px', border: '2px dashed rgba(0,0,0,0.1)', textAlign: 'center', letterSpacing: 2, position: 'relative', zIndex: 1 },
  table: { position: 'relative', zIndex: 1, border: '1px solid rgba(0,0,0,0.1)' },
  tableHeader: { display: 'flex', background: '#1a1a2e', padding: '12px 16px', gap: 8 },
  th: { fontFamily: 'var(--font-mono)', fontSize: 9, color: 'rgba(255,255,255,0.6)', letterSpacing: 2 },
  tableRow: { display: 'flex', padding: '12px 16px', gap: 8, alignItems: 'center', borderBottom: '1px solid rgba(0,0,0,0.05)' },
  td: { fontFamily: 'var(--font-body)', fontSize: 13, color: '#1a1a1a' },
  subjectTag: { fontFamily: 'var(--font-mono)', fontSize: 9, color: '#003388', background: 'rgba(0,51,136,0.08)', padding: '3px 8px', letterSpacing: 1 },
  statusBadge: { fontFamily: 'var(--font-mono)', fontSize: 9, padding: '3px 8px', letterSpacing: 1 },
  actionSelect: { fontFamily: 'var(--font-mono)', fontSize: 10, padding: '4px 8px', background: 'rgba(255,255,255,0.8)', border: '1px solid rgba(0,0,0,0.2)', color: '#1a1a1a', cursor: 'pointer', width: '100%' },
};
