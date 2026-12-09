import React from 'react';
import { Link } from 'react-router-dom';
import Foot from '../components/Foot';

const BLOG = 'https://zyros.dev/projects/pgx-lower-compiled-postgresql/';

const Flow: React.FC<{ steps: string[] }> = ({ steps }) => (
  <div className="px-flow">
    {steps.map((s, i) => (
      <React.Fragment key={s}>
        {i > 0 && <i>→</i>}
        <span>{s}</span>
      </React.Fragment>
    ))}
  </div>
);

const Home: React.FC = () => (
  <main className="px-wrap">
    <section className="px-hero">
      <div className="px-kicker">A PostgreSQL extension</div>
      <h1>Compile the query instead of interpreting it.</h1>
      <p>
        pgx-lower plugs modern database-compiler research (MLIR and LLVM) into stock PostgreSQL, so a query runs as
        generated machine code instead of a tree of interpreted operators.
      </p>
      <div className="px-cta">
        <Link className="px-btn" to="/query">Run a query</Link>
        <a className="px-btn ghost" href={BLOG}>Read the write-up</a>
      </div>
    </section>

    <div className="px-vs">
      <div className="px-card">
        <h3>Baseline</h3>
        <h4>PostgreSQL executor</h4>
        <Flow steps={['SQL', 'plan tree', 'interpret node by node']} />
        <p>Every row climbs a tree of function calls: scan, filter, project, aggregate. Flexible, but each tuple pays for the dispatch.</p>
      </div>
      <div className="px-card new">
        <h3>pgx-lower</h3>
        <h4>Compiled pipeline</h4>
        <Flow steps={['SQL', 'RelAlg', 'DB + DSA', 'LLVM', 'machine code']} />
        <p>The plan is lowered through MLIR dialects and compiled once, so the hot loop is tight code with no per-tuple dispatch.</p>
      </div>
    </div>

    <div className="px-three">
      <div><h3>Same database</h3><p>It is an extension, not a fork. Your tables, types and tooling stay PostgreSQL.</p></div>
      <div><h3>Side by side</h3><p>The demo runs each query on both engines and shows results, timings and plans together.</p></div>
      <div><h3>See the compiler</h3><p>Every query dumps its intermediate representation at each lowering stage.</p></div>
    </div>

    <p className="px-note">
      The demo database runs a debug build of pgx-lower so it can dump intermediate representations. Absolute timings
      are slower than a release build.
    </p>
    <Foot home />
  </main>
);

export default Home;
