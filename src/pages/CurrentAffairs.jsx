import { useState } from 'react';

const DOMAINS = ['Governance', 'Economy', 'International Relations', 'Environment', 'Science & Tech', 'Social Issues'];

const SYSTEM_PROMPT = `You are a UPSC current affairs intelligence analyst. Search for the latest developments related to the given domain from 2024-2025.

Return ONLY valid JSON:
{
  "domain": "...",
  "headline": "Most critical development in 2 lines",
  "developments": [
    {"title": "...", "date": "Month YYYY", "what": "What happened", "staticLink": "Which UPSC static topic this connects to", "examAngle": "How UPSC might test this"},
    ...3-5 items
  ],
  "keyFacts": ["Precise fact 1 with number/date", "Precise fact 2", "Precise fact 3"],
  "trapAlert": "The most likely trap UPSC would construct from recent events in this domain",
  "mustKnow": "Single most important thing to remember from this domain right now"
}`;

export default function CurrentAffairs({ user }) {
  const [domain, setDomain] = useState('');
  const [custom, setCustom] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [pinned, setPinned] = useState([]);

  const fetch_ = async () => {
    const q = domain || custom;
    if (!q) return setError('Select domain or enter custom topic.');
    setError(''); setLoading(true); setResult(null);
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': import.meta.env.VITE_ANTHROPIC_KEY, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-iab': 'true' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          tools: [{ type: 'web_search_20250305', name: 'web_search' }],
          messages: [{ role: 'user', content: `Search for latest UPSC-relevant current affairs in: ${q}. Focus on 2024-2025 developments. Connect each to static UPSC syllabus topics.` }]
        })
      });
      const data = await res.json();
      const textBlock = data.content?.find(b => b.type === 'text');
      if (!textBlock) throw new Error('No response');
      const clean = textBlock.text.replace(/```json|```/g, '').trim();
      setResult(JSON.parse(clean));
    } catch { setError('Search failed. Try again.'); }
    setLoading(false);
  };

  const pin = (item) => setPinned(p => [...p, item]);

  return (
    <div style={styles.root}>
      <div style={styles.chalkboard} />
      <div style={styles.noise} />

      <div style={styles.header}>
        <div style={styles.badge}>INTELLIGENCE BRIEF</div>
        <h1 style={styles.title}>CURRENT AFFAIRS<br /><span style={styles.titleSub}>DETECTIVE BOARD</span></h1>
      </div>

      <div style={styles.controls}>
        <div style={styles.domainGrid}>
          {DOMAINS.map(d => (
            <button key={d} style={{ ...styles.domainBtn, ...(domain === d ? styles.domainActive : {}) }} onClick={() => { setDomain(d); setCustom(''); }}>
              {d}
            </button>
          ))}
        </div>
        <div style={styles.customRow}>
          <input style={styles.input} placeholder="Or type custom topic / event..." value={custom} onChange={e => { setCustom(e.target.value); setDomain(''); }} />
          <button style={{ ...styles.searchBtn, opacity: loading ? 0.6 : 1 }} onClick={fetch_} disabled={loading}>
            {loading ? 'SEARCHING...' : 'INVESTIGATE →'}
          </button>
        </div>
        {error && <div style={styles.error}>{error}</div>}
      </div>

      {loading && (
        <div style={styles.loading}>
          <div style={styles.loadingDots}>
            <span>●</span><span>●</span><span>●</span>
          </div>
          <span style={styles.loadingText}>Scanning intelligence sources...</span>
        </div>
      )}

      {result && (
        <div style={styles.board}>
          {/* Headline card - pinned at top like newspaper */}
          <div style={styles.headline}>
            <div style={styles.headlineTag}>BREAKING INTEL — {result.domain}</div>
            <div style={styles.headlineText}>{result.headline}</div>
          </div>

          <div style={styles.boardGrid}>
            {/* Developments - pinned cards */}
            <div style={styles.devSection}>
              <div style={styles.sectionLabel}>▶ DEVELOPMENTS</div>
              {result.developments?.map((d, i) => (
                <div key={i} style={{ ...styles.devCard, transform: `rotate(${(i % 2 === 0 ? 1 : -1) * 0.5}deg)` }}>
                  <div style={styles.devPin} />
                  <div style={styles.devDate}>{d.date}</div>
                  <div style={styles.devTitle}>{d.title}</div>
                  <div style={styles.devWhat}>{d.what}</div>
                  <div style={styles.devDivider} />
                  <div style={styles.devLink}>
                    <span style={styles.devLinkLabel}>STATIC LINK: </span>
                    {d.staticLink}
                  </div>
                  <div style={styles.devExam}>
                    <span style={styles.devExamLabel}>EXAM ANGLE: </span>
                    {d.examAngle}
                  </div>
                  <button style={styles.pinBtn} onClick={() => pin(d)}>PIN ◈</button>
                </div>
              ))}
            </div>

            <div style={styles.rightCol}>
              {/* Key facts */}
              <div style={styles.factsCard}>
                <div style={styles.sectionLabel}>◆ KEY FACTS</div>
                {result.keyFacts?.map((f, i) => (
                  <div key={i} style={styles.factRow}>
                    <span style={styles.factBullet}>→</span>
                    <span style={styles.factText}>{f}</span>
                  </div>
                ))}
              </div>

              {/* Trap alert */}
              <div style={styles.trapCard}>
                <div style={styles.trapLabel}>⚠ TRAP ALERT</div>
                <div style={styles.trapText}>{result.trapAlert}</div>
              </div>

              {/* Must know */}
              <div style={styles.mustCard}>
                <div style={styles.mustLabel}>★ MUST KNOW</div>
                <div style={styles.mustText}>{result.mustKnow}</div>
              </div>
            </div>
          </div>

          {/* Pinned items */}
          {pinned.length > 0 && (
            <div style={styles.pinnedSection}>
              <div style={styles.sectionLabel}>📌 PINNED FOR REVISION</div>
              <div style={styles.pinnedGrid}>
                {pinned.map((p, i) => (
                  <div key={i} style={styles.pinnedCard}>
                    <div style={styles.pinnedTitle}>{p.title}</div>
                    <div style={styles.pinnedLink}>{p.staticLink}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  root: { minHeight: '100vh', background: '#1a2a1a', position: 'relative', padding: '40px', overflowY: 'auto' },
  chalkboard: { position: 'fixed', inset: 0, background: 'linear-gradient(135deg, #1a2a1a 0%, #0f1f0f 100%)', pointerEvents: 'none' },
  noise: { position: 'fixed', inset: 0, backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'0.03\'/%3E%3C/svg%3E")', pointerEvents: 'none', opacity: 0.4 },
  header: { position: 'relative', zIndex: 1, marginBottom: 32 },
  badge: { fontFamily: 'var(--font-mono)', fontSize: 10, color: '#dc2626', border: '2px solid #dc2626', display: 'inline-block', padding: '4px 12px', letterSpacing: 4, marginBottom: 16, background: 'rgba(220,38,38,0.1)' },
  title: { fontFamily: 'var(--font-display)', fontSize: 52, color: '#e8e0d0', letterSpacing: 4, lineHeight: 0.9 },
  titleSub: { color: '#a0c080', fontSize: 28 },
  controls: { position: 'relative', zIndex: 1, background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)', padding: '24px', marginBottom: 32 },
  domainGrid: { display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  domainBtn: { padding: '8px 16px', background: 'transparent', border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: 1, transition: 'all 0.2s' },
  domainActive: { background: 'rgba(160,192,128,0.2)', border: '1px solid #a0c080', color: '#a0c080' },
  customRow: { display: 'flex', gap: 12 },
  input: { flex: 1, padding: '12px 16px', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontFamily: 'var(--font-body)', fontSize: 14, outline: 'none' },
  searchBtn: { padding: '12px 24px', background: '#dc2626', color: '#fff', fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: 2 },
  error: { fontFamily: 'var(--font-mono)', fontSize: 11, color: '#dc2626', marginTop: 12, letterSpacing: 1 },
  loading: { position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 16, padding: '32px' },
  loadingDots: { display: 'flex', gap: 8, color: '#dc2626', fontSize: 20 },
  loadingText: { fontFamily: 'var(--font-mono)', fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: 2 },
  board: { position: 'relative', zIndex: 1 },
  headline: { background: 'rgba(0,0,0,0.5)', border: '2px solid rgba(255,255,255,0.1)', padding: '24px 32px', marginBottom: 32, borderLeft: '4px solid #dc2626' },
  headlineTag: { fontFamily: 'var(--font-mono)', fontSize: 10, color: '#dc2626', letterSpacing: 4, marginBottom: 12 },
  headlineText: { fontFamily: 'var(--font-serif)', fontSize: 22, color: '#e8e0d0', lineHeight: 1.5, fontStyle: 'italic' },
  boardGrid: { display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, marginBottom: 32 },
  devSection: { display: 'flex', flexDirection: 'column', gap: 16 },
  sectionLabel: { fontFamily: 'var(--font-mono)', fontSize: 10, color: 'rgba(255,255,255,0.3)', letterSpacing: 4, marginBottom: 4 },
  devCard: { background: '#f5f0e8', padding: '20px', position: 'relative', boxShadow: '3px 3px 12px rgba(0,0,0,0.5)', color: '#1a1a1a' },
  devPin: { position: 'absolute', top: -8, left: '50%', width: 14, height: 14, borderRadius: '50%', background: '#dc2626', transform: 'translateX(-50%)', boxShadow: '0 2px 4px rgba(0,0,0,0.4)' },
  devDate: { fontFamily: 'var(--font-mono)', fontSize: 10, color: '#888', letterSpacing: 2, marginBottom: 8 },
  devTitle: { fontFamily: 'var(--font-serif)', fontSize: 17, fontWeight: 700, color: '#1a1a1a', marginBottom: 8, lineHeight: 1.4 },
  devWhat: { fontFamily: 'var(--font-elegant)', fontSize: 14, color: '#333', lineHeight: 1.6, marginBottom: 12 },
  devDivider: { height: 1, background: '#ccc', margin: '12px 0' },
  devLink: { fontFamily: 'var(--font-mono)', fontSize: 11, color: '#1a6600', marginBottom: 6 },
  devLinkLabel: { fontWeight: 700 },
  devExam: { fontFamily: 'var(--font-mono)', fontSize: 11, color: '#660000' },
  devExamLabel: { fontWeight: 700 },
  pinBtn: { position: 'absolute', bottom: 12, right: 12, fontFamily: 'var(--font-mono)', fontSize: 9, color: '#888', letterSpacing: 1, background: 'none', border: '1px solid #ccc', padding: '3px 8px', cursor: 'pointer' },
  rightCol: { display: 'flex', flexDirection: 'column', gap: 16 },
  factsCard: { background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)', padding: '20px' },
  factRow: { display: 'flex', gap: 10, marginBottom: 10, alignItems: 'flex-start' },
  factBullet: { color: '#a0c080', fontFamily: 'var(--font-mono)', flexShrink: 0, marginTop: 2 },
  factText: { fontFamily: 'var(--font-body)', fontSize: 13, color: 'rgba(255,255,255,0.75)', lineHeight: 1.5 },
  trapCard: { background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.3)', padding: '20px' },
  trapLabel: { fontFamily: 'var(--font-mono)', fontSize: 10, color: '#dc2626', letterSpacing: 3, marginBottom: 12 },
  trapText: { fontFamily: 'var(--font-body)', fontSize: 13, color: 'rgba(255,255,255,0.8)', lineHeight: 1.6 },
  mustCard: { background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.3)', padding: '20px' },
  mustLabel: { fontFamily: 'var(--font-mono)', fontSize: 10, color: '#fbbf24', letterSpacing: 3, marginBottom: 12 },
  mustText: { fontFamily: 'var(--font-elegant)', fontSize: 16, color: '#fff', lineHeight: 1.6, fontStyle: 'italic' },
  pinnedSection: { background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)', padding: '24px' },
  pinnedGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 16 },
  pinnedCard: { background: '#f5f0e8', padding: '12px', transform: 'rotate(-1deg)' },
  pinnedTitle: { fontFamily: 'var(--font-mono)', fontSize: 11, color: '#1a1a1a', marginBottom: 6 },
  pinnedLink: { fontFamily: 'var(--font-mono)', fontSize: 10, color: '#660000' },
};
