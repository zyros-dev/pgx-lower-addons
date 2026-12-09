import React, { useState } from 'react';
import Editor from '../components/Editor';
import Foot from '../components/Foot';
import Results from '../components/Results';
import { Comparison, compare, loadSql, runQuery } from '../lib/api';

const Query: React.FC = () => {
  const [sql, setSql] = useState('-- Pick a TPC-H query above, or write your own SELECT\n');
  const [active, setActive] = useState(0);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [out, setOut] = useState<Comparison | null>(null);

  const pick = async (n: number) => {
    setActive(n);
    setFailure(null);
    try {
      setSql(await loadSql(n));
    } catch (e) {
      setFailure((e as Error).message);
    }
  };

  const run = async () => {
    setBusy(true);
    setFailure(null);
    try {
      setOut(compare(await runQuery(sql)));
    } catch (e) {
      setFailure((e as Error).message);
    }
    setBusy(false);
  };

  return (
    <main className="px-wrap">
      <div className="px-title"><h1>Run a query on both engines</h1><span>TPC-H, scale factor 1</span></div>
      <div className="px-label">TPC-H queries</div>
      <div className="px-chips">
        {Array.from({ length: 22 }, (_, i) => i + 1).map((n) => (
          <button key={n} type="button" className={n === active ? 'on' : ''} onClick={() => pick(n)}>Q{n}</button>
        ))}
      </div>
      <div className="px-editor">
        <div className="bar">
          <span>{active ? `Q${active}` : 'Custom query'}</span>
          <span>drag the corner to resize</span>
        </div>
        <Editor value={sql} onChange={setSql} />
      </div>
      <div className="px-run">
        <button className="px-btn" type="button" onClick={run} disabled={busy}>
          {busy ? 'Running...' : 'Run on both engines'}
        </button>
        <small>pgx-lower is a debug build here so it can dump IR; expect slower absolute times.</small>
        {out?.cached && <span className="px-badge">CACHED</span>}
      </div>
      {failure && <div className="px-err" role="alert">{failure}</div>}
      {out && <Results c={out} />}
      <Foot />
    </main>
  );
};

export default Query;
