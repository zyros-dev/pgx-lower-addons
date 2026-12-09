import { API_BASE_URL } from '../config';

export interface Output {
  title: string;
  content: string;
  latency_ms?: number | null;
}

export interface EngineResult {
  database: string;
  version: string;
  latency_ms: number;
  cached: boolean;
  outputs: Output[];
}

export interface QueryResponse {
  cached: boolean;
  result: { main_display: string; results: EngineResult[] };
}

export interface Table {
  head: string[];
  rows: string[][];
}

export interface Profile {
  label: string;
  ms: number;
}

export interface Comparison {
  cached: boolean;
  pgxMs: number | null;
  baseMs: number | null;
  speedup: number | null;
  table: Table | null;
  identical: boolean | null;
  plan: string | null;
  irStages: Output[];
  profile: Profile[];
  error: string | null;
}

export async function loadSql(n: number): Promise<string> {
  const r = await fetch(`${API_BASE_URL}/resources/${n}.sql`);
  if (!r.ok) throw new Error(`could not load Q${n}`);
  return r.text();
}

export async function runQuery(query: string): Promise<QueryResponse> {
  const r = await fetch(`${API_BASE_URL}/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  if (!r.ok) {
    const body = (await r.json().catch(() => ({}))) as { detail?: string };
    throw new Error(body.detail ?? `request failed (${r.status})`);
  }
  return (await r.json()) as QueryResponse;
}

function parseTable(text: string): Table | null {
  const lines = text.split('\n');
  if (lines.length < 3 || !lines[1].startsWith('---')) return null;
  const cut = (l: string) => l.split(' | ');
  return { head: cut(lines[0]), rows: lines.slice(2).map(cut) };
}

function sameTable(a: string, b: string): boolean {
  const norm = (s: string) => s.split('\n').slice(2).map((l) => l.replace(/\s+/g, '')).sort().join('\n');
  return norm(a) === norm(b);
}

function parseProfile(text: string): Profile[] {
  try {
    const data = JSON.parse(text) as Record<string, number>;
    return Object.entries(data)
      .filter(([, v]) => typeof v === 'number' && v > 0)
      .map(([k, v]) => ({ label: k.replace(/_ms$/, '').replace(/_/g, ' '), ms: v }));
  } catch {
    return [];
  }
}

export function compare(resp: QueryResponse): Comparison {
  const engines = resp.result.results;
  const pgx = engines.find((e) => e.database === 'pgx-lower');
  const base = engines.find((e) => e.database !== 'pgx-lower');
  const find = (e: EngineResult | undefined, t: string) => e?.outputs.find((o) => o.title === t);
  const pgxRows = find(pgx, 'Query Results');
  const baseRows = find(base, 'Query Results');
  const sqlError = find(base, 'SQL Error');
  const pgxMs = pgx ? pgx.latency_ms : null;
  const baseMs = baseRows?.latency_ms ?? base?.latency_ms ?? null;
  const profileOut = pgx?.outputs.find((o) => /profile/i.test(o.title));
  let error: string | null = sqlError ? sqlError.content : null;
  if (!pgx || !base) error = error ?? 'One engine did not answer; showing what came back.';
  return {
    cached: resp.cached,
    pgxMs,
    baseMs,
    speedup: pgxMs && baseMs ? baseMs / pgxMs : null,
    table: pgxRows ? parseTable(pgxRows.content) : baseRows ? parseTable(baseRows.content) : null,
    identical: pgxRows && baseRows ? sameTable(pgxRows.content, baseRows.content) : null,
    plan: find(base, 'Query Plan (EXPLAIN ANALYZE)')?.content ?? null,
    irStages: pgx ? pgx.outputs.filter((o) => o.title.startsWith('IR: ')) : [],
    profile: profileOut ? parseProfile(profileOut.content) : [],
    error,
  };
}
