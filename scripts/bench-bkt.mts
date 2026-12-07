// Times one adaptive step (decay on read + selection + BKT update) on this machine.
import { createKcMap, applySessionDecay, selectNext, recordResponse } from '../src/engine/bkt.ts';
const N = 100_000;
let kcs = createKcMap(1, 0.5);
const t0 = Date.now() - 30 * 86400000;
const samples: number[] = [];
let now = t0;
for (let i = 0; i < N; i++) {
  const s = performance.now();
  const { kcs: cur, reviewQueue } = applySessionDecay(kcs, now);
  const sel = selectNext(cur, 1 + (i % 40), reviewQueue, []);
  kcs = { ...cur, [sel.kc]: recordResponse(cur[sel.kc], Math.random() < 0.7, now) };
  samples.push(performance.now() - s);
  now += 60_000;
}
samples.sort((a, b) => a - b);
const q = (p: number) => samples[Math.floor(p * (N - 1))] * 1000;
console.log(`steps=${N} median=${q(0.5).toFixed(1)}us p95=${q(0.95).toFixed(1)}us p99=${q(0.99).toFixed(1)}us`);
