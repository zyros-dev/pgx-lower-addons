import React, { useState } from 'react';
import { Comparison, Table } from '../lib/api';

const fmt = (n: number) => (n >= 100 ? n.toFixed(0) : n.toFixed(1));

const Race: React.FC<{ c: Comparison }> = ({ c }) => {
  const worst = Math.max(c.pgxMs ?? 0, c.baseMs ?? 0) || 1;
  const bar = (ms: number | null) => `${ms === null ? 0 : Math.max(2, (ms / worst) * 100)}%`;
  return (
    <div className="px-race" aria-label="Timing comparison">
      <div className="px-card px-eng new">
        <h3>pgx-lower</h3>
        <div className="ver">PostgreSQL 17 + pgx-lower, compiled</div>
        <div className="ms">{c.pgxMs === null ? '-' : fmt(c.pgxMs)}<small>ms</small></div>
        <div className="px-bar"><i style={{ width: bar(c.pgxMs) }} /></div>
      </div>
      <div className="px-card px-eng">
        <h3>Baseline</h3>
        <div className="ver">PostgreSQL 17, interpreted executor</div>
        <div className="ms">{c.baseMs === null ? '-' : fmt(c.baseMs)}<small>ms</small></div>
        <div className="px-bar"><i style={{ width: bar(c.baseMs) }} /></div>
      </div>
      <div className="px-speed">
        <b>{c.speedup === null ? '-' : `${c.speedup.toFixed(1)}x`}</b>
        <span>{c.speedup === null ? 'no comparison' : c.speedup >= 1 ? 'faster on this query' : 'slower on this query'}</span>
      </div>
    </div>
  );
};

const Grid: React.FC<{ t: Table }> = ({ t }) => (
  <div className="px-tbl-wrap">
    <table className="px-tbl">
      <thead><tr>{t.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>
        {t.rows.map((r, i) => (
          <tr key={i}>{r.map((v, j) => <td key={j}>{v}</td>)}</tr>
        ))}
      </tbody>
    </table>
  </div>
);

const COLORS = ['#8a8f98', '#a07be0', '#6d3fd6', '#2e7a4b', '#1c5fa8', '#9c4f00'];

const Profile: React.FC<{ c: Comparison }> = ({ c }) => {
  const total = c.profile.reduce((a, p) => a + p.ms, 0);
  if (total === 0) return <p className="px-empty">This build did not report a per-phase profile for the query.</p>;
  return (
    <>
      <div className="px-label">pgx-lower, {fmt(total)} ms total</div>
      <div className="px-break">
        {c.profile.map((p, i) => (
          <div key={p.label} style={{ width: `${(p.ms / total) * 100}%`, background: COLORS[i % COLORS.length] }} title={p.label}>
            {p.ms / total > 0.14 ? `${p.label} ${fmt(p.ms)}` : ' '}
          </div>
        ))}
      </div>
      <div className="px-legend">
        {c.profile.map((p, i) => (
          <span key={p.label}><i style={{ background: COLORS[i % COLORS.length] }} />{p.label} {fmt(p.ms)} ms</span>
        ))}
      </div>
    </>
  );
};

type Tab = 'plan' | 'ir' | 'time';

const Tabs: React.FC<{ c: Comparison }> = ({ c }) => {
  const [tab, setTab] = useState<Tab>('plan');
  const [stage, setStage] = useState(0);
  const tabs: [Tab, string][] = [['plan', 'Baseline plan'], ['ir', 'Compiler IR'], ['time', 'Where the time goes']];
  const ir = c.irStages[Math.min(stage, c.irStages.length - 1)];
  return (
    <div className="px-tabs">
      <div className="tl" role="tablist">
        {tabs.map(([id, label]) => (
          <button key={id} role="tab" type="button" aria-selected={tab === id} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      <div className="pane" role="tabpanel">
        {tab === 'plan' && (
          <>
            <div className="px-label" style={{ marginBottom: 8 }}>EXPLAIN ANALYZE, PostgreSQL 17</div>
            {c.plan ? <pre className="px-code">{c.plan}</pre> : <p className="px-empty">No plan was returned.</p>}
          </>
        )}
        {tab === 'ir' && (c.irStages.length === 0 ? <p className="px-empty">No IR stages were dumped for this query.</p> : (
          <>
            <div className="px-stages">
              {c.irStages.map((s, i) => (
                <button key={s.title} type="button" aria-pressed={i === stage} onClick={() => setStage(i)}>
                  {i + 1} {s.title.replace('IR: ', '')}
                </button>
              ))}
            </div>
            <pre className="px-code">{ir.content}</pre>
          </>
        ))}
        {tab === 'time' && <Profile c={c} />}
      </div>
    </div>
  );
};

const Results: React.FC<{ c: Comparison }> = ({ c }) => (
  <>
    {c.error && <div className="px-err" role="alert">{c.error}</div>}
    <Race c={c} />
    {c.table && (
      <>
        <h2 className="px-sec">
          Results
          {c.identical !== null && (
            <span className={c.identical ? 'px-match' : 'px-match diff'}>
              {c.identical ? 'identical on both engines' : 'engines returned different rows'}
            </span>
          )}
        </h2>
        <Grid t={c.table} />
      </>
    )}
    <Tabs c={c} />
  </>
);

export default Results;
