import { useState, useEffect, useRef, useCallback } from "react";

const FONT_LINK = "https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@700;800&display=swap";

const SCAN_CONFIGS = [
  { id: "crunchbase", label: "Crunchbase", icon: "◈", color: "#00ff88", query: (kw) => `site:crunchbase.com/organization new startup ${kw} founded 2024 2025` },
  { id: "techcrunch", label: "TechCrunch", icon: "◉", color: "#ff6b35", query: (kw) => `site:techcrunch.com new ${kw} startup company launch 2024 2025` },
  { id: "linkedin", label: "LinkedIn", icon: "◆", color: "#00a8ff", query: (kw) => `site:linkedin.com/company ${kw} startup founded 2024 new company` },
  { id: "github", label: "GitHub Trending", icon: "◇", color: "#bf5fff", query: (kw) => `site:github.com ${kw} new open source company project trending 2024 2025` },
  { id: "rss", label: "RSS / News", icon: "◎", color: "#ffd700", query: (kw) => `${kw} new startup company launch announcement funding round seed 2025` },
];

const STYLES = `
  @import url('${FONT_LINK}');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #030810;
    --bg2: #060f1e;
    --border: rgba(0, 220, 130, 0.15);
    --green: #00ff88;
    --cyan: #00d4ff;
    --orange: #ff6b35;
    --gold: #ffd700;
    --purple: #bf5fff;
    --blue: #00a8ff;
    --text: #c8e6d0;
    --muted: #4a7a5a;
    --danger: #ff4466;
  }

  body { background: var(--bg); color: var(--text); font-family: 'Space Mono', monospace; }

  .radar-app {
    min-height: 100vh;
    background: var(--bg);
    background-image:
      radial-gradient(ellipse 80% 50% at 50% -20%, rgba(0,255,136,0.06) 0%, transparent 60%),
      repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(0,255,136,0.02) 40px, rgba(0,255,136,0.02) 41px),
      repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(0,255,136,0.02) 40px, rgba(0,255,136,0.02) 41px);
    padding: 24px;
    position: relative;
    overflow-x: hidden;
  }

  .header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 32px;
    flex-wrap: wrap;
    gap: 16px;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .radar-icon {
    width: 48px; height: 48px;
    border: 2px solid var(--green);
    border-radius: 50%;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .radar-icon::before {
    content: '';
    position: absolute;
    inset: 6px;
    border-radius: 50%;
    border: 1px solid rgba(0,255,136,0.3);
  }
  .radar-icon::after {
    content: '';
    position: absolute;
    inset: 14px;
    border-radius: 50%;
    background: var(--green);
    animation: pulse 2s infinite;
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.4; transform: scale(0.8); }
  }

  .brand-text h1 {
    font-family: 'Syne', sans-serif;
    font-size: 22px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.5px;
    line-height: 1;
  }
  .brand-text p {
    font-size: 10px;
    color: var(--muted);
    letter-spacing: 2px;
    text-transform: uppercase;
    margin-top: 4px;
  }

  .status-bar {
    display: flex;
    align-items: center;
    gap: 16px;
    font-size: 11px;
  }
  .status-dot {
    width: 8px; height: 8px;
    border-radius: 50%;
    background: var(--green);
    box-shadow: 0 0 8px var(--green);
    animation: pulse 1.5s infinite;
  }
  .status-text { color: var(--muted); }
  .status-count { color: var(--green); font-weight: 700; }

  /* Search Panel */
  .search-panel {
    background: var(--bg2);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 24px;
    position: relative;
    overflow: hidden;
  }
  .search-panel::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, var(--green), transparent);
  }

  .search-label {
    font-size: 10px;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: var(--muted);
    margin-bottom: 12px;
  }

  .search-row {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
  }

  .search-input-wrap {
    flex: 1;
    min-width: 260px;
    position: relative;
  }

  .search-input {
    width: 100%;
    background: rgba(0,255,136,0.04);
    border: 1px solid rgba(0,255,136,0.2);
    border-radius: 8px;
    padding: 12px 16px;
    color: #fff;
    font-family: 'Space Mono', monospace;
    font-size: 14px;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .search-input:focus {
    border-color: var(--green);
    box-shadow: 0 0 0 3px rgba(0,255,136,0.08);
  }
  .search-input::placeholder { color: var(--muted); }

  .source-toggles {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: 14px;
  }
  .source-toggle {
    padding: 6px 12px;
    border-radius: 6px;
    border: 1px solid;
    font-size: 11px;
    font-family: 'Space Mono', monospace;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    gap: 6px;
    background: transparent;
  }
  .source-toggle.active { opacity: 1; }
  .source-toggle:not(.active) { opacity: 0.35; filter: grayscale(1); }

  .scan-btn {
    padding: 12px 28px;
    background: var(--green);
    color: #000;
    border: none;
    border-radius: 8px;
    font-family: 'Space Mono', monospace;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    gap: 8px;
    white-space: nowrap;
    letter-spacing: 1px;
  }
  .scan-btn:hover:not(:disabled) { background: #00ffaa; box-shadow: 0 0 20px rgba(0,255,136,0.4); transform: translateY(-1px); }
  .scan-btn:disabled { opacity: 0.5; cursor: not-allowed; }

  .spinner {
    width: 14px; height: 14px;
    border: 2px solid rgba(0,0,0,0.3);
    border-top-color: #000;
    border-radius: 50%;
    animation: spin 0.6s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* Progress */
  .scan-progress {
    margin-top: 16px;
    animation: fadeIn 0.3s;
  }
  @keyframes fadeIn { from { opacity:0; transform:translateY(4px); } to { opacity:1; transform:translateY(0); } }

  .progress-steps {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 12px;
  }
  .progress-step {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    padding: 4px 10px;
    border-radius: 4px;
    border: 1px solid;
    transition: all 0.3s;
  }
  .progress-step.pending { border-color: rgba(255,255,255,0.1); color: var(--muted); }
  .progress-step.active { border-color: var(--cyan); color: var(--cyan); background: rgba(0,212,255,0.08); animation: blink 1s infinite; }
  .progress-step.done { border-color: rgba(0,255,136,0.3); color: var(--green); background: rgba(0,255,136,0.06); }
  @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.6} }

  .progress-bar-track {
    height: 2px;
    background: rgba(255,255,255,0.08);
    border-radius: 2px;
    overflow: hidden;
  }
  .progress-bar-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--green), var(--cyan));
    transition: width 0.5s ease;
    box-shadow: 0 0 8px var(--green);
  }

  /* Results Grid */
  .results-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
    flex-wrap: wrap;
    gap: 12px;
  }
  .results-title {
    font-size: 10px;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: var(--muted);
  }

  .filter-row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .filter-btn {
    padding: 4px 10px;
    border-radius: 4px;
    border: 1px solid rgba(255,255,255,0.1);
    font-size: 10px;
    font-family: 'Space Mono', monospace;
    cursor: pointer;
    background: transparent;
    color: var(--muted);
    transition: all 0.2s;
    letter-spacing: 1px;
  }
  .filter-btn.active {
    border-color: var(--green);
    color: var(--green);
    background: rgba(0,255,136,0.08);
  }

  .results-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
    gap: 16px;
  }

  .company-card {
    background: var(--bg2);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 20px;
    position: relative;
    overflow: hidden;
    transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s;
    animation: cardIn 0.4s ease both;
    cursor: pointer;
  }
  @keyframes cardIn {
    from { opacity: 0; transform: translateY(12px) scale(0.98); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  .company-card:hover {
    transform: translateY(-2px);
    border-color: rgba(0,255,136,0.3);
    box-shadow: 0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(0,255,136,0.1);
  }
  .company-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 2px;
    opacity: 0.7;
  }

  .card-source-badge {
    position: absolute;
    top: 12px; right: 12px;
    font-size: 9px;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    padding: 2px 8px;
    border-radius: 3px;
    border: 1px solid;
    opacity: 0.8;
  }

  .card-signal {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
  }
  .signal-strength {
    display: flex;
    gap: 2px;
    align-items: flex-end;
  }
  .signal-bar {
    width: 3px;
    border-radius: 1px;
    background: rgba(255,255,255,0.1);
  }
  .signal-bar.lit { background: var(--green); }

  .card-name {
    font-family: 'Syne', sans-serif;
    font-size: 16px;
    font-weight: 700;
    color: #fff;
    margin-bottom: 6px;
    padding-right: 80px;
    line-height: 1.3;
  }

  .card-desc {
    font-size: 12px;
    color: var(--text);
    line-height: 1.6;
    margin-bottom: 14px;
    opacity: 0.7;
  }

  .card-meta {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
  }
  .meta-tag {
    font-size: 10px;
    display: flex;
    align-items: center;
    gap: 4px;
    color: var(--muted);
  }
  .meta-tag span { color: var(--text); }

  .card-link {
    display: inline-block;
    margin-top: 12px;
    font-size: 10px;
    color: var(--cyan);
    text-decoration: none;
    letter-spacing: 1px;
    opacity: 0.7;
    word-break: break-all;
  }
  .card-link:hover { opacity: 1; text-decoration: underline; }

  /* Radar visual */
  .radar-visual {
    display: flex;
    justify-content: center;
    margin: 32px 0;
  }
  .radar-svg-wrap {
    position: relative;
    width: 200px; height: 200px;
  }
  .radar-sweep {
    transform-origin: center;
    animation: sweep 3s linear infinite;
  }
  @keyframes sweep { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

  .empty-state {
    text-align: center;
    padding: 60px 20px;
    color: var(--muted);
  }
  .empty-state-icon {
    font-size: 48px;
    margin-bottom: 16px;
    opacity: 0.3;
  }
  .empty-state h3 {
    font-family: 'Syne', sans-serif;
    font-size: 18px;
    color: rgba(255,255,255,0.2);
    margin-bottom: 8px;
  }
  .empty-state p { font-size: 12px; }

  .error-msg {
    background: rgba(255,68,102,0.08);
    border: 1px solid rgba(255,68,102,0.2);
    border-radius: 8px;
    padding: 16px;
    font-size: 12px;
    color: var(--danger);
    margin-top: 12px;
  }

  .stats-row {
    display: flex;
    gap: 12px;
    margin-bottom: 24px;
    flex-wrap: wrap;
  }
  .stat-box {
    flex: 1;
    min-width: 100px;
    background: var(--bg2);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 12px 16px;
    animation: fadeIn 0.4s;
  }
  .stat-val {
    font-family: 'Syne', sans-serif;
    font-size: 24px;
    font-weight: 800;
    color: var(--green);
  }
  .stat-label { font-size: 10px; color: var(--muted); letter-spacing: 1px; margin-top: 2px; }

  @media (max-width: 600px) {
    .radar-app { padding: 16px; }
    .results-grid { grid-template-columns: 1fr; }
    .search-row { flex-direction: column; }
    .scan-btn { width: 100%; justify-content: center; }
  }
`;

const SOURCE_COLORS = {
  crunchbase: "#00ff88",
  techcrunch: "#ff6b35",
  linkedin: "#00a8ff",
  github: "#bf5fff",
  rss: "#ffd700",
};

function SignalBars({ strength = 3 }) {
  const heights = [6, 10, 14, 18, 22];
  return (
    <div className="signal-strength">
      {heights.map((h, i) => (
        <div
          key={i}
          className={`signal-bar ${i < strength ? "lit" : ""}`}
          style={{ height: h }}
        />
      ))}
    </div>
  );
}

function CompanyCard({ company, index }) {
  const srcColor = SOURCE_COLORS[company.source] || "#00ff88";
  const src = SCAN_CONFIGS.find((s) => s.id === company.source);
  const signal = Math.min(5, Math.max(2, Math.floor(Math.random() * 3) + 2));

  return (
    <div
      className="company-card"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div
        className="company-card"
        style={{
          padding: 0,
          border: "none",
          background: "none",
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0, left: 0, right: 0,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${srcColor}, transparent)`,
            opacity: 0.8,
          }}
        />
      </div>

      <div
        className="card-source-badge"
        style={{ borderColor: srcColor, color: srcColor }}
      >
        {src?.icon} {src?.label || company.source}
      </div>

      <div className="card-signal">
        <SignalBars strength={signal} />
        <span style={{ fontSize: 10, color: "var(--muted)" }}>SIGNAL {signal}/5</span>
      </div>

      <div className="card-name">{company.name}</div>
      <div className="card-desc">{company.description}</div>

      <div className="card-meta">
        {company.founded && (
          <div className="meta-tag">
            📅 Founded <span>{company.founded}</span>
          </div>
        )}
        {company.location && (
          <div className="meta-tag">
            📍 <span>{company.location}</span>
          </div>
        )}
        {company.stage && (
          <div className="meta-tag">
            💰 <span>{company.stage}</span>
          </div>
        )}
        {company.employees && (
          <div className="meta-tag">
            👥 <span>{company.employees}</span>
          </div>
        )}
      </div>

      {company.url && (
        <a
          className="card-link"
          href={company.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          ↗ {company.url.replace(/^https?:\/\/(www\.)?/, "").slice(0, 60)}
        </a>
      )}
    </div>
  );
}

function RadarAnimation({ scanning }) {
  return (
    <div className="radar-visual">
      <div className="radar-svg-wrap">
        <svg width="200" height="200" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="95" fill="none" stroke="rgba(0,255,136,0.08)" strokeWidth="1" />
          <circle cx="100" cy="100" r="68" fill="none" stroke="rgba(0,255,136,0.08)" strokeWidth="1" />
          <circle cx="100" cy="100" r="42" fill="none" stroke="rgba(0,255,136,0.1)" strokeWidth="1" />
          <circle cx="100" cy="100" r="18" fill="none" stroke="rgba(0,255,136,0.15)" strokeWidth="1" />
          <line x1="100" y1="5" x2="100" y2="195" stroke="rgba(0,255,136,0.06)" strokeWidth="1" />
          <line x1="5" y1="100" x2="195" y2="100" stroke="rgba(0,255,136,0.06)" strokeWidth="1" />
          <line x1="33" y1="33" x2="167" y2="167" stroke="rgba(0,255,136,0.04)" strokeWidth="1" />
          <line x1="167" y1="33" x2="33" y2="167" stroke="rgba(0,255,136,0.04)" strokeWidth="1" />
          {scanning && (
            <g className="radar-sweep">
              <defs>
                <linearGradient id="sweepGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="rgba(0,255,136,0)" />
                  <stop offset="100%" stopColor="rgba(0,255,136,0.5)" />
                </linearGradient>
              </defs>
              <path
                d="M 100 100 L 100 5 A 95 95 0 0 1 195 100 Z"
                fill="url(#sweepGrad)"
              />
              <line x1="100" y1="100" x2="100" y2="5"
                stroke="#00ff88" strokeWidth="2" opacity="0.8"
              />
            </g>
          )}
          <circle cx="100" cy="100" r="4" fill="#00ff88" />
          {[
            { x: 140, y: 55, d: 3 }, { x: 60, y: 130, d: 2 },
            { x: 155, y: 125, d: 1 }, { x: 75, y: 70, d: 2 },
          ].map((dot, i) => (
            <circle
              key={i}
              cx={dot.x} cy={dot.y} r={dot.d + 1}
              fill="#00ff88"
              opacity={scanning ? 0.8 : 0.3}
              style={scanning ? { animation: `pulse ${1 + i * 0.3}s infinite` } : {}}
            />
          ))}
        </svg>
      </div>
    </div>
  );
}

export default function IndustryRadar() {
  const [keyword, setKeyword] = useState("");
  const [activeSources, setActiveSources] = useState(
    SCAN_CONFIGS.map((s) => s.id)
  );
  const [scanning, setScanning] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [progress, setProgress] = useState([]);
  const [error, setError] = useState("");
  const [filterSource, setFilterSource] = useState("all");
  const [hasScanned, setHasScanned] = useState(false);
  const abortRef = useRef(null);

  const toggleSource = (id) => {
    setActiveSources((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const runScan = useCallback(async () => {
    if (!keyword.trim()) return;
    setScanning(true);
    setError("");
    setCompanies([]);
    setHasScanned(true);

    const sources = SCAN_CONFIGS.filter((s) => activeSources.includes(s.id));
    const steps = sources.map((s) => ({ ...s, status: "pending" }));
    setProgress(steps);

    let allCompanies = [];

    for (let i = 0; i < sources.length; i++) {
      const src = sources[i];

      setProgress((prev) =>
        prev.map((s, idx) => ({
          ...s,
          status: idx < i ? "done" : idx === i ? "active" : "pending",
        }))
      );

      try {
        const systemPrompt = `You are an industry intelligence analyst. Your task is to find REAL new companies in the "${keyword}" industry/sector using web search.

Search for companies and return ONLY a JSON array (no markdown, no explanation) with this structure:
[
  {
    "name": "Company Name",
    "description": "One sentence about what they do",
    "founded": "2024 or 2025",
    "location": "City, Country",
    "stage": "Seed / Series A / Stealth / etc",
    "employees": "1-10 / 11-50 / etc",
    "url": "https://..."
  }
]

Rules:
- Return 3-6 companies maximum
- Only real, verifiable companies
- Focus on companies founded in 2023-2025 (new/emerging)
- Source: ${src.label}
- If no companies found, return []
- Return ONLY the JSON array, nothing else`;

        const userMsg = `Search for new companies in the "${keyword}" sector from ${src.label}. Use this search query: "${src.query(keyword)}"`;

const resp = await fetch("http://localhost:5000/api/search", {
  method: "POST",
  headers: { 
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    systemPrompt: systemPrompt,
    userMsg: userMsg,
  }),
});

        if (!resp.ok) {
          const errData = await resp.json().catch(() => ({}));
          throw new Error(errData?.error?.message || `HTTP ${resp.status}`);
        }

        const data = await resp.json();

        // Extract text from content blocks
        const textBlocks = (data.content || [])
          .filter((b) => b.type === "text")
          .map((b) => b.text)
          .join("\n");

        // Parse JSON from response
        const jsonMatch = textBlocks.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          const withSource = parsed
            .filter((c) => c.name && c.description)
            .map((c) => ({ ...c, source: src.id, id: `${src.id}-${c.name}-${Math.random()}` }));
          allCompanies = [...allCompanies, ...withSource];
          setCompanies([...allCompanies]);
        }
      } catch (err) {
        console.error(`Error scanning ${src.label}:`, err);
        // Don't abort all — continue with other sources
      }

      setProgress((prev) =>
        prev.map((s, idx) => ({
          ...s,
          status: idx <= i ? "done" : s.status,
        }))
      );

      // Small delay between sources
      await new Promise((r) => setTimeout(r, 400));
    }

    setScanning(false);
  }, [keyword, activeSources]);

  const filteredCompanies =
    filterSource === "all"
      ? companies
      : companies.filter((c) => c.source === filterSource);

  const sourceCounts = companies.reduce((acc, c) => {
    acc[c.source] = (acc[c.source] || 0) + 1;
    return acc;
  }, {});

  return (
    <>
      <style>{STYLES}</style>
      <div className="radar-app">
        {/* Header */}
        <div className="header">
          <div className="brand">
            <div className="radar-icon" />
            <div className="brand-text">
              <h1>AI INDUSTRY RADAR</h1>
              <p>Automated company intelligence system</p>
            </div>
          </div>
          <div className="status-bar">
            <div className="status-dot" />
            <span className="status-text">SYSTEM ONLINE</span>
            {companies.length > 0 && (
              <>
                <span style={{ color: "var(--muted)" }}>·</span>
                <span className="status-count">{companies.length} SIGNALS DETECTED</span>
              </>
            )}
          </div>
        </div>

        {/* Search Panel */}
        <div className="search-panel">
          <div className="search-label">▸ TARGET SECTOR DEFINITION</div>
          <div className="search-row">
            <div className="search-input-wrap">
              <input
                className="search-input"
                placeholder="e.g. AI agents, biotech, fintech payments, climate tech..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !scanning && runScan()}
              />
            </div>
            <button
              className="scan-btn"
              onClick={runScan}
              disabled={scanning || !keyword.trim()}
            >
              {scanning ? (
                <>
                  <div className="spinner" />
                  SCANNING...
                </>
              ) : (
                <>⬡ INITIATE SCAN</>
              )}
            </button>
          </div>

          {/* Source Toggles */}
          <div className="source-toggles">
            {SCAN_CONFIGS.map((src) => (
              <button
                key={src.id}
                className={`source-toggle ${activeSources.includes(src.id) ? "active" : ""}`}
                style={{
                  borderColor: src.color,
                  color: src.color,
                }}
                onClick={() => toggleSource(src.id)}
              >
                {src.icon} {src.label}
              </button>
            ))}
          </div>

          {/* Progress */}
          {scanning && (
            <div className="scan-progress">
              <div className="progress-steps">
                {progress.map((step) => (
                  <div
                    key={step.id}
                    className={`progress-step ${step.status}`}
                    style={{
                      borderColor:
                        step.status === "done"
                          ? SOURCE_COLORS[step.id]
                          : step.status === "active"
                          ? "var(--cyan)"
                          : "rgba(255,255,255,0.1)",
                      color:
                        step.status === "done"
                          ? SOURCE_COLORS[step.id]
                          : undefined,
                    }}
                  >
                    {step.status === "done" ? "✓" : step.status === "active" ? "⟳" : "○"}{" "}
                    {step.label}
                  </div>
                ))}
              </div>
              <div className="progress-bar-track">
                <div
                  className="progress-bar-fill"
                  style={{
                    width: `${
                      (progress.filter((s) => s.status === "done").length /
                        Math.max(progress.length, 1)) *
                      100
                    }%`,
                  }}
                />
              </div>
            </div>
          )}

          {error && <div className="error-msg">⚠ {error}</div>}
        </div>

        {/* Stats */}
        {companies.length > 0 && (
          <div className="stats-row">
            <div className="stat-box">
              <div className="stat-val">{companies.length}</div>
              <div className="stat-label">COMPANIES DETECTED</div>
            </div>
            <div className="stat-box">
              <div className="stat-val">{Object.keys(sourceCounts).length}</div>
              <div className="stat-label">SOURCES ACTIVE</div>
            </div>
            <div className="stat-box">
              <div className="stat-val">
                {companies.filter((c) => c.founded === "2025" || c.founded?.includes("2025")).length}
              </div>
              <div className="stat-label">FOUNDED 2025</div>
            </div>
            <div className="stat-box">
              <div className="stat-val">
                {companies.filter((c) => c.stage?.toLowerCase().includes("seed") || c.stage?.toLowerCase().includes("stealth")).length}
              </div>
              <div className="stat-label">EARLY STAGE</div>
            </div>
          </div>
        )}

        {/* Results */}
        {hasScanned && (
          <div>
            <div className="results-header">
              <div className="results-title">
                ▸ DETECTED SIGNALS ({filteredCompanies.length})
              </div>
              <div className="filter-row">
                <button
                  className={`filter-btn ${filterSource === "all" ? "active" : ""}`}
                  onClick={() => setFilterSource("all")}
                >
                  ALL
                </button>
                {SCAN_CONFIGS.filter((s) => sourceCounts[s.id]).map((src) => (
                  <button
                    key={src.id}
                    className={`filter-btn ${filterSource === src.id ? "active" : ""}`}
                    onClick={() => setFilterSource(src.id)}
                    style={filterSource === src.id ? { borderColor: SOURCE_COLORS[src.id], color: SOURCE_COLORS[src.id] } : {}}
                  >
                    {src.icon} {src.label} ({sourceCounts[src.id]})
                  </button>
                ))}
              </div>
            </div>

            {filteredCompanies.length === 0 && !scanning ? (
              <>
                <RadarAnimation scanning={false} />
                <div className="empty-state">
                  <div className="empty-state-icon">◎</div>
                  <h3>No signals detected yet</h3>
                  <p>Try different keywords or enable more sources</p>
                </div>
              </>
            ) : (
              <>
                {scanning && companies.length === 0 && (
                  <RadarAnimation scanning={true} />
                )}
                <div className="results-grid">
                  {filteredCompanies.map((company, i) => (
                    <CompanyCard key={company.id} company={company} index={i} />
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {!hasScanned && (
          <>
            <RadarAnimation scanning={false} />
            <div className="empty-state">
              <h3>Ready to scan</h3>
              <p>Enter your target sector and hit INITIATE SCAN</p>
            </div>
          </>
        )}
      </div>
    </>
  );
}
