// How loaded is the graphics card? The tools that render the 3D scene look before they start. They ALWAYS run
// (Mario, 2026-12-18: no stop on a loaded card). When something else is using the card (a game) they say so in
// one line, because timings taken then are not reliable; pictures are not affected.
// Read from nvidia-smi. Where that does not exist nothing is known.
import { execSync } from 'node:child_process';
import { sleep } from './cdp.mjs';

const smi = (q) => { try { return execSync(`nvidia-smi --query-gpu=${q} --format=csv,noheader,nounits`, { encoding: 'utf8' }).trim(); } catch { return null; } };
// name, load in percent, memory in use and in all
export const card = () => { const s = smi('name,utilization.gpu,memory.used,memory.total'); if (!s) return 'unknown (nvidia-smi not found)'; const [n, u, m, t] = s.split(', '); return `${n}, ${u} % load, ${m} of ${t} MiB in use`; };
// the load in percent: the middle one of five readings over two seconds, or -1 where it cannot be read
export async function load() {
  const r = [];
  for (let i = 0; i < 5; i++) { const s = smi('utilization.gpu'); if (s === null) return -1; r.push(+s); if (i < 4) await sleep(500); }
  return r.sort((a, b) => a - b)[2];
}
export const BUSY = 20; // percent: a desktop at rest is below 10, a game above 30 even in its menu
// for a tool that renders the scene: it never stops the tool. On a loaded card it prints one line, so that nobody
// trusts the timings of that run. Not with --mock (nothing is drawn then)
export async function needCard(args = process.argv) {
  if (args.includes('--mock')) return;
  const u = await load();
  if (u >= BUSY) console.log(`note: the graphics card is at ${u} % load from something else. Running anyway; timings of this run are not reliable.`);
}
