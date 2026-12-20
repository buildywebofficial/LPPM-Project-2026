// tests/benchmark.mjs — Pengujian Kinerja & Response Time API (Verifikasi Perangkat Lunak CPMK-4/5)
const BASE = process.env.BASE_URL || 'http://localhost:3100';
const ROUNDS = Number(process.env.ROUNDS || 10);

const ENDPOINTS = [
  '/api/public/statistik',
  '/api/public/berita',
  '/api/public/dokumen',
  '/api/publikasi',
];

async function measure(path) {
  const times = [];
  let status = 0;
  for (let i = 0; i < ROUNDS; i++) {
    const t0 = performance.now();
    const res = await fetch(BASE + path);
    await res.text();
    const dt = performance.now() - t0;
    status = res.status;
    times.push(dt);
  }
  times.sort((a, b) => a - b);
  const avg = times.reduce((a, b) => a + b, 0) / times.length;
  const p95 = times[Math.min(times.length - 1, Math.floor(times.length * 0.95))];
  return {
    endpoint: path,
    status,
    minMs: Number(times[0].toFixed(1)),
    avgMs: Number(avg.toFixed(1)),
    p95Ms: Number(p95.toFixed(1)),
    maxMs: Number(times[times.length - 1].toFixed(1)),
  };
}

console.log(`=== API Performance Benchmark (${ROUNDS} requests/endpoint @ ${BASE}) ===`);
const rows = [];
for (const ep of ENDPOINTS) {
  rows.push(await measure(ep));
}
console.table(rows);
