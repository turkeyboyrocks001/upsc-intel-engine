import { useState, useEffect } from 'react';
import { getTopics, saveTopic } from '../storage';

export default function SelfTest({ user }) {
  const [topics, setTopics] = useState([]);
  const [selected, setSelected] = useState(null);
  const [phase, setPhase] = useState('select'); // select | test | result
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [current, setCurrent] = useState('');
  const [timeLeft, setTimeLeft] = useState(120);
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => { setTopics(getTopics(user.id)); }, [user.id]);

  useEffect(() => {
    if (!timerActive) return;
    if (timeLeft <= 0) return;
    const t = setInterval(() => setTimeLeft(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [timerActive, timeLeft]);

  const startTest = (topic) => {
    setSelected(topic);
    setPhase('test');
    setQIndex(0);
    setAnswers([]);
    setCurrent('');
    setTimeLeft(120);
    setTimerActive(true);
  };

  const submitAnswer = (result) => {
    const newAnswers = [...answers, { q: selected.encoding?.selfTest?.[qIndex], answer: current, result }];
    setAnswers(newAnswers);
    setCurrent('');
    setTimerActive(false);
    if (qIndex < 2) {
      setQIndex(i => i + 1);
      setTimeLeft(120);
      setTimerActive(true);
    } else {
      const passed = newAnswers.filter(a => a.result === 'pass').length;
      const finalResult = passed >= 2 ? 'pass' : 'fail';
      const updated = { ...selected, testResult: finalResult, testedAt: new Date().toISOString() };
      saveTopic(user.id, updated);
      setSelected(updated);
      setPhase('result');
      setTimerActive(false);
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timerColor = timeLeft < 30 ? '#dc2626' : timeLeft < 60 ? '#fbbf24' : '#10b981';

  const pendingTopics = topics.filter(t => !t.testResult || t.testResult === 'fail');
  const passedTopics = topics.filter(t => t.testResult === 'pass');

  return (
    <div style={styles.root}>
      {phase === 'select' && (
        <>
          <div style={styles.header}>
            <div style={styles.badge}>EXAMINATION HALL</div>
            <h1 style={styles.title}>SELF TEST</h1>
            <p style={styles.sub}>No notes. Memory only. Adversarial questions.</p>
          </div>

          {topics.length === 0 ? (
            <div style={styles.empty}>No topics encoded yet. Go to ENCODER first.</div>
          ) : (
            <div style={styles.topicGrid}>
              <div style={styles.section}>
                <div style={styles.sectionLabel}>PENDING / FAILED ({pendingTopics.length})</div>
                {pendingTopics.map(t => (
                  <div key={t.id} style={styles.topicCard} onClick={() => startTest(t)}>
                    <div style={styles.topicSubject}>{t.subject}</div>
                    <div style={styles.topicName}>{t.topic}</div>
                    <div style={{ ...styles.topicStatus, color: t.testResult === 'fail' ? '#dc2626' : '#fbbf24' }}>
                      {t.testResult === 'fail' ? '✗ FAILED — RETRY' : '○ NOT TESTED'}
                    </div>
                    <div style={styles.startHint}>CLICK TO START TEST →</div>
                  </div>
                ))}
              </div>
              {passedTopics.length > 0 && (
                <div style={styles.section}>
                  <div style={styles.sectionLabel}>PASSED ({passedTopics.length})</div>
                  {passedTopics.map(t => (
                    <div key={t.id} style={{ ...styles.topicCard, opacity: 0.5 }} onClick={() => startTest(t)}>
                      <div style={styles.topicSubject}>{t.subject}</div>
                      <div style={styles.topicName}>{t.topic}</div>
                      <div style={{ ...styles.topicStatus, color: '#10b981' }}>✓ PASSED</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {phase === 'test' && selected && (
        <div style={styles.examRoom}>
          <div style={styles.examHeader}>
            <div style={styles.examMeta}>
              <span style={styles.examSubject}>{selected.subject}</span>
              <span style={styles.examTopic}>{selected.topic}</span>
            </div>
            <div style={{ ...styles.timer, color: timerColor, borderColor: timerColor }}>
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </div>
            <div style={styles.examProgress}>Q {qIndex + 1} / 3</div>
          </div>

          <div style={styles.progressBar}>
            <div style={{ ...styles.progressFill, width: `${((qIndex) / 3) * 100}%` }} />
          </div>

          <div style={styles.questionCard}>
            <div style={styles.questionNum}>QUESTION {qIndex + 1}</div>
            <div style={styles.questionText}>{selected.encoding?.selfTest?.[qIndex]}</div>
          </div>

          <div style={styles.answerSection}>
            <div style={styles.answerLabel}>YOUR ANSWER (from memory only)</div>
            <textarea style={styles.textarea} value={current} onChange={e => setCurrent(e.target.value)} placeholder="Write your answer here without looking at notes..." rows={5} />
          </div>

          <div style={styles.verdict}>
            <div style={styles.verdictLabel}>HOW DID YOU DO?</div>
            <div style={styles.verdictBtns}>
              <button style={{ ...styles.verdictBtn, background: 'rgba(220,38,38,0.15)', border: '2px solid #dc2626', color: '#dc2626' }} onClick={() => submitAnswer('fail')}>
                ✗ FAILED — Couldn't recall precisely
              </button>
              <button style={{ ...styles.verdictBtn, background: 'rgba(251,191,36,0.15)', border: '2px solid #fbbf24', color: '#fbbf24' }} onClick={() => submitAnswer('partial')}>
                ◑ PARTIAL — Got most of it
              </button>
              <button style={{ ...styles.verdictBtn, background: 'rgba(16,185,129,0.15)', border: '2px solid #10b981', color: '#10b981' }} onClick={() => submitAnswer('pass')}>
                ✓ PASSED — Recalled precisely
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === 'result' && selected && answers.length > 0 && (
        <div style={styles.resultRoom}>
          <div style={styles.resultHeader}>
            <div style={styles.resultVerdict}>
              {selected.testResult === 'pass'
                ? <><div style={{ ...styles.resultIcon, color: '#10b981' }}>✓</div><div style={{ ...styles.resultTitle, color: '#10b981' }}>ENCODING VERIFIED</div></>
                : <><div style={{ ...styles.resultIcon, color: '#dc2626' }}>✗</div><div style={{ ...styles.resultTitle, color: '#dc2626' }}>RE-ENCODE REQUIRED</div></>
              }
            </div>
            <div style={styles.resultTopic}>{selected.topic}</div>
          </div>

          <div style={styles.resultAnswers}>
            {answers.map((a, i) => (
              <div key={i} style={{ ...styles.resultAnswer, borderLeft: `3px solid ${a.result === 'pass' ? '#10b981' : a.result === 'partial' ? '#fbbf24' : '#dc2626'}` }}>
                <div style={styles.resultQ}>Q{i + 1}: {a.q}</div>
                <div style={styles.resultA}>{a.answer || '(no answer)'}</div>
                <div style={{ ...styles.resultMark, color: a.result === 'pass' ? '#10b981' : a.result === 'partial' ? '#fbbf24' : '#dc2626' }}>
                  {a.result.toUpperCase()}
                </div>
              </div>
            ))}
          </div>

          <div style={styles.resultActions}>
            {selected.testResult !== 'pass' && (
              <div style={styles.reencodeNote}>Go back to ENCODER → re-read this topic → come back in 3 days.</div>
            )}
            <button style={styles.backBtn} onClick={() => { setPhase('select'); setTopics(getTopics(user.id)); }}>
              ← BACK TO TOPICS
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  root: { minHeight: '100vh', background: '#f5f5f0', padding: '40px', overflowY: 'auto' },
  header: { marginBottom: 40 },
  badge: { fontFamily: 'var(--font-mono)', fontSize: 10, color: '#1a1a1a', border: '2px solid #1a1a1a', display: 'inline-block', padding: '4px 12px', letterSpacing: 4, marginBottom: 16 },
  title: { fontFamily: 'var(--font-display)', fontSize: 64, color: '#1a1a1a', letterSpacing: 4, lineHeight: 1 },
  sub: { fontFamily: 'var(--font-mono)', fontSize: 12, color: '#666', letterSpacing: 2, marginTop: 8 },
  empty: { fontFamily: 'var(--font-mono)', fontSize: 13, color: '#666', padding: '40px', border: '2px dashed #ccc', textAlign: 'center', letterSpacing: 2 },
  topicGrid: { display: 'flex', flexDirection: 'column', gap: 32 },
  section: {},
  sectionLabel: { fontFamily: 'var(--font-mono)', fontSize: 10, color: '#999', letterSpacing: 4, marginBottom: 16, borderBottom: '1px solid #ddd', paddingBottom: 8 },
  topicCard: { background: '#fff', border: '2px solid #e0e0e0', padding: '20px 24px', marginBottom: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 20, transition: 'all 0.2s', position: 'relative' },
  topicSubject: { fontFamily: 'var(--font-mono)', fontSize: 9, color: '#999', letterSpacing: 3, width: 100 },
  topicName: { flex: 1, fontFamily: 'var(--font-body)', fontSize: 15, color: '#1a1a1a', fontWeight: 600 },
  topicStatus: { fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: 1, width: 160 },
  startHint: { fontFamily: 'var(--font-mono)', fontSize: 9, color: '#ccc', letterSpacing: 2 },
  examRoom: { maxWidth: 720, margin: '0 auto' },
  examHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, background: '#1a1a1a', padding: '16px 24px' },
  examMeta: { display: 'flex', flexDirection: 'column', gap: 4 },
  examSubject: { fontFamily: 'var(--font-mono)', fontSize: 9, color: '#fbbf24', letterSpacing: 3 },
  examTopic: { fontFamily: 'var(--font-body)', fontSize: 14, color: '#fff' },
  timer: { fontFamily: 'var(--font-display)', fontSize: 40, border: '2px solid', padding: '4px 16px', lineHeight: 1 },
  examProgress: { fontFamily: 'var(--font-mono)', fontSize: 12, color: '#fff', letterSpacing: 2 },
  progressBar: { height: 4, background: '#e0e0e0', marginBottom: 32 },
  progressFill: { height: '100%', background: '#1a1a1a', transition: 'width 0.3s' },
  questionCard: { background: '#1a1a1a', padding: '40px', marginBottom: 24 },
  questionNum: { fontFamily: 'var(--font-mono)', fontSize: 10, color: 'rgba(255,255,255,0.3)', letterSpacing: 4, marginBottom: 20 },
  questionText: { fontFamily: 'var(--font-elegant)', fontSize: 22, color: '#fff', lineHeight: 1.6, fontStyle: 'italic' },
  answerSection: { marginBottom: 24 },
  answerLabel: { fontFamily: 'var(--font-mono)', fontSize: 10, color: '#666', letterSpacing: 3, marginBottom: 12 },
  textarea: { width: '100%', padding: '16px', background: '#fff', border: '2px solid #1a1a1a', fontSize: 14, fontFamily: 'var(--font-elegant)', lineHeight: 1.7, outline: 'none', resize: 'vertical', color: '#1a1a1a' },
  verdict: {},
  verdictLabel: { fontFamily: 'var(--font-mono)', fontSize: 10, color: '#666', letterSpacing: 3, marginBottom: 12 },
  verdictBtns: { display: 'flex', gap: 12 },
  verdictBtn: { flex: 1, padding: '16px', fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: 1, cursor: 'pointer', transition: 'all 0.2s' },
  resultRoom: { maxWidth: 720, margin: '0 auto' },
  resultHeader: { background: '#1a1a1a', padding: '40px', marginBottom: 24, textAlign: 'center' },
  resultVerdict: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginBottom: 12 },
  resultIcon: { fontFamily: 'var(--font-display)', fontSize: 56, lineHeight: 1 },
  resultTitle: { fontFamily: 'var(--font-display)', fontSize: 36, letterSpacing: 3 },
  resultTopic: { fontFamily: 'var(--font-body)', fontSize: 16, color: 'rgba(255,255,255,0.5)' },
  resultAnswers: { display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 },
  resultAnswer: { background: '#fff', padding: '20px 24px', border: '1px solid #e0e0e0' },
  resultQ: { fontFamily: 'var(--font-mono)', fontSize: 11, color: '#666', letterSpacing: 1, marginBottom: 8 },
  resultA: { fontFamily: 'var(--font-elegant)', fontSize: 15, color: '#1a1a1a', lineHeight: 1.6, marginBottom: 12 },
  resultMark: { fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: 3, fontWeight: 700 },
  resultActions: { textAlign: 'center' },
  reencodeNote: { fontFamily: 'var(--font-mono)', fontSize: 11, color: '#dc2626', letterSpacing: 1, marginBottom: 16, border: '1px solid #dc2626', padding: '12px', display: 'inline-block' },
  backBtn: { display: 'block', width: '100%', padding: '16px', background: '#1a1a1a', color: '#fff', fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: 3, cursor: 'pointer', marginTop: 16 },
};
