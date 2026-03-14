import { useState } from 'react';
import { saveTopic } from '../storage';

const SUBJECTS = ['Polity', 'Economy', 'History', 'Geography', 'Environment', 'Science & Tech'];
const STEPS = ['ANCHOR FACT', 'BOUNDARY MAP', 'TRAP CONSTRUCTION', 'PRECISION ANCHORS', 'CONNECTION MAP', 'SELF-TEST QUESTIONS'];

const SYSTEM_PROMPT = `You are a UPSC forensic analyst. Given a topic, produce a complete adversarial encoding in JSON format.

Return ONLY valid JSON with this exact structure:
{
  "anchorFact": "One precise sentence with all key facts, numbers, articles, authorities",
  "boundary": {
    "whatItIs": "Exact definition and scope",
    "whatItIsNot": "Common confusions and what this is NOT",
    "exception": "The single most tested exception or nuance",
    "exactScope": "Numbers, time limits, conditions - nothing vague"
  },
  "traps": [
    {"trapNum": 1, "falseStatement": "...", "pattern": "FEATURE ADDITION|FEATURE REMOVAL|SCOPE CONFUSION|AUTHORITY SWAP|DEFINITIONAL TRAP|PROCEDURAL DETAIL|COUNTRY/LOCATION SWAP|CHRONOLOGICAL TRAP|ASSOCIATION SWAP|FALSE RECOVERY|REQUIREMENT CONFUSION", "detection": "What word or logic exposes this as wrong"},
    {"trapNum": 2, "falseStatement": "...", "pattern": "...", "detection": "..."},
    {"trapNum": 3, "falseStatement": "...", "pattern": "...", "detection": "..."}
  ],
  "precision": {
    "who": "Exact authority/body/person",
    "what": "Exact action/provision/mechanism",
    "whenHowLong": "Exact time limits, durations, deadlines",
    "howMuch": "Exact numbers, percentages, quorums",
    "condition": "What must be true for this to apply"
  },
  "connections": {
    "topic1": "Connected topic and HOW it connects",
    "topic2": "Connected topic and HOW it connects",
    "currentAffairs": "Any recent 2024-2025 event/policy/amendment related to this topic",
    "commonConfusion": "What topic candidates typically confuse this with"
  },
  "selfTest": [
    "State the anchor fact precisely",
    "What is the most tested exception or boundary?",
    "Construct Trap 1 from memory - which pattern does it use?"
  ]
}`;

export default function Encoder({ user }) {
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const encode = async () => {
    if (!subject || !topic.trim()) return setError('Select subject and enter topic.');
    setError(''); setLoading(true); setResult(null); setSaved(false);
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': import.meta.env.VITE_ANTHROPIC_KEY, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-iab': 'true' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          tools: [{ type: 'web_search_20250305', name: 'web_search' }],
          messages: [{ role: 'user', content: `Encode this UPSC topic completely: Subject: ${subject}, Topic: ${topic}. Search for current affairs related to this topic from 2024-2025.` }]
        })
      });
      const data = await res.json();
      const textBlock = data.content?.find(b => b.type === 'text');
      if (!textBlock) throw new Error('No response');
      const clean = textBlock.text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);
      setActiveStep(0);
    } catch (e) {
      setError('Encoding failed. Check connection and try again.');
    }
    setLoading(false);
  };

  const save = () => {
    const topicData = { id: Date.now().toString(), subject, topic, encoding: result, encodedAt: new Date().toISOString(), testResult: null };
    saveTopic(user.id, topicData);
    setSaved(true);
  };

  return (
    <div style={styles.root}>
      <div style={styles.gridBg} />
      <div style={styles.header}>
        <div style={styles.badge}>FORENSIC LAB</div>
        <h1 style={styles.title}>TOPIC ENCODER</h1>
        <p style={styles.sub}>Adversarial 6-Step Encoding Engine</p>
      </div>

      {/* Input section */}
      <div style={styles.inputPanel}>
        <div style={styles.inputRow}>
          <select style={styles.select} value={subject} onChange={e => setSubject(e.target.value)}>
            <option value="">— SELECT SUBJECT —</option>
            {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <input style={styles.input} placeholder="Enter topic (e.g. Article 356 — President's Rule)" value={topic} onChange={e => setTopic(e.target.value)} onKeyDown={e => e.key === 'Enter' && encode()} />
          <button style={{ ...styles.encodeBtn, opacity: loading ? 0.6 : 1 }} onClick={encode} disabled={loading}>
            {loading ? 'ENCODING...' : 'ENCODE →'}
          </button>
        </div>
        {error && <div style={styles.error}>{error}</div>}
        {loading && (
          <div style={styles.loadingBar}>
            <div style={styles.loadingFill} />
            <span style={styles.loadingText}>Searching web + applying forensic framework...</span>
          </div>
        )}
      </div>

      {/* Result */}
      {result && (
        <div style={styles.resultContainer}>
          {/* Step tabs */}
          <div style={styles.stepTabs}>
            {STEPS.map((s, i) => (
              <button key={i} style={{ ...styles.stepTab, ...(activeStep === i ? styles.stepTabActive : {}) }} onClick={() => setActiveStep(i)}>
                <span style={styles.stepNum}>{i + 1}</span>
                <span style={styles.stepLabel}>{s}</span>
              </button>
            ))}
          </div>

          {/* Step content */}
          <div style={styles.stepContent}>
            {activeStep === 0 && (
              <div style={styles.stepPanel}>
                <div style={styles.stepPanelTitle}>◈ ANCHOR FACT</div>
                <div style={styles.anchorBox}>{result.anchorFact}</div>
                <div style={styles.stepHint}>This is your ONE authoritative version. No second source. Encode this precisely.</div>
              </div>
            )}

            {activeStep === 1 && (
              <div style={styles.stepPanel}>
                <div style={styles.stepPanelTitle}>◈ BOUNDARY MAP</div>
                {[
                  { label: 'WHAT IT IS', value: result.boundary?.whatItIs, color: '#10b981' },
                  { label: 'WHAT IT IS NOT', value: result.boundary?.whatItIsNot, color: '#dc2626' },
                  { label: 'THE EXCEPTION', value: result.boundary?.exception, color: '#fbbf24' },
                  { label: 'EXACT SCOPE', value: result.boundary?.exactScope, color: '#818cf8' },
                ].map(b => (
                  <div key={b.label} style={{ ...styles.boundaryRow, borderLeft: `3px solid ${b.color}` }}>
                    <div style={{ ...styles.boundaryLabel, color: b.color }}>{b.label}</div>
                    <div style={styles.boundaryVal}>{b.value}</div>
                  </div>
                ))}
              </div>
            )}

            {activeStep === 2 && (
              <div style={styles.stepPanel}>
                <div style={styles.stepPanelTitle}>◈ TRAP CONSTRUCTION</div>
                <div style={styles.trapHint}>These are the exact deceptions UPSC would use on this topic.</div>
                {result.traps?.map(t => (
                  <div key={t.trapNum} style={styles.trapCard}>
                    <div style={styles.trapHeader}>
                      <span style={styles.trapNum}>TRAP {t.trapNum}</span>
                      <span style={styles.trapPattern}>{t.pattern}</span>
                    </div>
                    <div style={styles.trapStatement}>"{t.falseStatement}"</div>
                    <div style={styles.trapDetection}>
                      <span style={styles.trapDetectLabel}>DETECTION: </span>
                      {t.detection}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeStep === 3 && (
              <div style={styles.stepPanel}>
                <div style={styles.stepPanelTitle}>◈ PRECISION ANCHORS</div>
                {result.precision && Object.entries(result.precision).map(([k, v]) => (
                  <div key={k} style={styles.precisionRow}>
                    <div style={styles.precisionKey}>{k.replace(/([A-Z])/g, ' $1').toUpperCase()}</div>
                    <div style={styles.precisionVal}>{v}</div>
                  </div>
                ))}
              </div>
            )}

            {activeStep === 4 && (
              <div style={styles.stepPanel}>
                <div style={styles.stepPanelTitle}>◈ CONNECTION MAP</div>
                {result.connections && [
                  { key: 'topic1', label: 'CONNECTS TO (1)' },
                  { key: 'topic2', label: 'CONNECTS TO (2)' },
                  { key: 'currentAffairs', label: 'CURRENT AFFAIRS 2024-25' },
                  { key: 'commonConfusion', label: 'COMMON CONFUSION' },
                ].map(c => (
                  <div key={c.key} style={styles.connRow}>
                    <div style={styles.connLabel}>{c.label}</div>
                    <div style={styles.connVal}>{result.connections[c.key]}</div>
                  </div>
                ))}
              </div>
            )}

            {activeStep === 5 && (
              <div style={styles.stepPanel}>
                <div style={styles.stepPanelTitle}>◈ SELF-TEST QUESTIONS</div>
                <div style={styles.testNote}>Do this 3 days after encoding. Answer from memory only.</div>
                {result.selfTest?.map((q, i) => (
                  <div key={i} style={styles.testQ}>
                    <span style={styles.testQNum}>Q{i + 1}</span>
                    <span style={styles.testQText}>{q}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Navigation */}
            <div style={styles.stepNav}>
              <button style={styles.navBtn} onClick={() => setActiveStep(s => Math.max(0, s - 1))} disabled={activeStep === 0}>← PREV</button>
              <div style={styles.stepDots}>
                {STEPS.map((_, i) => <div key={i} style={{ ...styles.dot, background: i <= activeStep ? '#fbbf24' : 'rgba(255,255,255,0.1)' }} />)}
              </div>
              {activeStep < 5
                ? <button style={styles.navBtn} onClick={() => setActiveStep(s => Math.min(5, s + 1))}>NEXT →</button>
                : <button style={{ ...styles.navBtn, background: saved ? '#10b981' : '#fbbf24', color: '#000' }} onClick={save}>{saved ? '✓ SAVED' : 'SAVE TOPIC'}</button>
              }
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  root: { minHeight: '100vh', background: '#0f0f0f', position: 'relative', padding: '40px', overflowY: 'auto' },
  gridBg: { position: 'fixed', inset: 0, backgroundImage: 'linear-gradient(rgba(251,191,36,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(251,191,36,0.04) 1px, transparent 1px)', backgroundSize: '30px 30px', pointerEvents: 'none' },
  header: { marginBottom: 32 },
  badge: { fontFamily: 'var(--font-mono)', fontSize: 10, color: '#fbbf24', border: '1px solid #fbbf24', display: 'inline-block', padding: '3px 10px', letterSpacing: 4, marginBottom: 16 },
  title: { fontFamily: 'var(--font-display)', fontSize: 56, color: '#fff', letterSpacing: 4, lineHeight: 1 },
  sub: { fontFamily: 'var(--font-mono)', fontSize: 12, color: 'rgba(255,255,255,0.3)', letterSpacing: 2, marginTop: 8 },
  inputPanel: { background: 'rgba(251,191,36,0.05)', border: '1px solid rgba(251,191,36,0.2)', padding: '24px', marginBottom: 32 },
  inputRow: { display: 'flex', gap: 12, alignItems: 'stretch' },
  select: { padding: '14px 16px', background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: 1, cursor: 'pointer', flexShrink: 0 },
  input: { flex: 1, padding: '14px 16px', background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: 14, fontFamily: 'var(--font-body)', outline: 'none' },
  encodeBtn: { padding: '14px 28px', background: '#fbbf24', color: '#000', fontFamily: 'var(--font-mono)', fontSize: 13, letterSpacing: 2, fontWeight: 700, flexShrink: 0, transition: 'opacity 0.2s' },
  error: { fontFamily: 'var(--font-mono)', fontSize: 11, color: '#dc2626', marginTop: 12, letterSpacing: 1 },
  loadingBar: { marginTop: 16, position: 'relative', height: 3, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' },
  loadingFill: { position: 'absolute', top: 0, left: '-40%', width: '40%', height: '100%', background: 'linear-gradient(90deg, transparent, #fbbf24, transparent)', animation: 'slide 1.5s infinite' },
  loadingText: { fontFamily: 'var(--font-mono)', fontSize: 10, color: 'rgba(255,255,255,0.3)', letterSpacing: 2, display: 'block', marginTop: 8 },
  resultContainer: { background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)' },
  stepTabs: { display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.08)', overflow: 'auto' },
  stepTab: { display: 'flex', alignItems: 'center', gap: 8, padding: '16px 20px', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: 1, color: 'rgba(255,255,255,0.3)', borderBottom: '2px solid transparent', transition: 'all 0.2s', flexShrink: 0 },
  stepTabActive: { color: '#fbbf24', borderBottomColor: '#fbbf24', background: 'rgba(251,191,36,0.05)' },
  stepNum: { width: 20, height: 20, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 },
  stepLabel: {},
  stepContent: { padding: '32px' },
  stepPanel: {},
  stepPanelTitle: { fontFamily: 'var(--font-mono)', fontSize: 11, color: '#fbbf24', letterSpacing: 4, marginBottom: 24 },
  anchorBox: { background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.3)', padding: '24px', fontFamily: 'var(--font-elegant)', fontSize: 20, color: '#fff', lineHeight: 1.7, marginBottom: 16 },
  stepHint: { fontFamily: 'var(--font-mono)', fontSize: 10, color: 'rgba(255,255,255,0.3)', letterSpacing: 1, fontStyle: 'italic' },
  boundaryRow: { padding: '16px 20px', marginBottom: 12, background: 'rgba(255,255,255,0.02)' },
  boundaryLabel: { fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: 3, marginBottom: 8 },
  boundaryVal: { fontFamily: 'var(--font-body)', fontSize: 14, color: 'rgba(255,255,255,0.8)', lineHeight: 1.6 },
  trapHint: { fontFamily: 'var(--font-mono)', fontSize: 10, color: 'rgba(255,255,255,0.3)', letterSpacing: 1, marginBottom: 20 },
  trapCard: { background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)', padding: '20px', marginBottom: 16 },
  trapHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  trapNum: { fontFamily: 'var(--font-mono)', fontSize: 10, color: '#dc2626', letterSpacing: 3 },
  trapPattern: { fontFamily: 'var(--font-mono)', fontSize: 9, color: '#fbbf24', background: 'rgba(251,191,36,0.1)', padding: '3px 10px', letterSpacing: 1 },
  trapStatement: { fontFamily: 'var(--font-elegant)', fontSize: 17, color: '#fff', fontStyle: 'italic', lineHeight: 1.6, marginBottom: 12 },
  trapDetection: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'rgba(255,255,255,0.5)' },
  trapDetectLabel: { color: '#10b981', fontWeight: 700 },
  precisionRow: { display: 'flex', gap: 20, padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' },
  precisionKey: { fontFamily: 'var(--font-mono)', fontSize: 10, color: '#818cf8', letterSpacing: 2, width: 160, flexShrink: 0 },
  precisionVal: { fontFamily: 'var(--font-body)', fontSize: 14, color: 'rgba(255,255,255,0.8)', lineHeight: 1.5 },
  connRow: { display: 'flex', gap: 20, padding: '16px', marginBottom: 8, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' },
  connLabel: { fontFamily: 'var(--font-mono)', fontSize: 9, color: '#fbbf24', letterSpacing: 2, width: 160, flexShrink: 0, paddingTop: 2 },
  connVal: { fontFamily: 'var(--font-body)', fontSize: 14, color: 'rgba(255,255,255,0.8)', lineHeight: 1.5 },
  testNote: { fontFamily: 'var(--font-mono)', fontSize: 10, color: '#dc2626', letterSpacing: 1, marginBottom: 24, border: '1px solid rgba(220,38,38,0.3)', padding: '10px 16px' },
  testQ: { display: 'flex', gap: 16, padding: '20px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', marginBottom: 12, alignItems: 'flex-start' },
  testQNum: { fontFamily: 'var(--font-display)', fontSize: 32, color: '#fbbf24', lineHeight: 1, flexShrink: 0 },
  testQText: { fontFamily: 'var(--font-elegant)', fontSize: 18, color: '#fff', lineHeight: 1.6 },
  stepNav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 32, paddingTop: 24, borderTop: '1px solid rgba(255,255,255,0.08)' },
  navBtn: { padding: '12px 24px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: 2 },
  stepDots: { display: 'flex', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: '50%', transition: 'background 0.3s' },
};
