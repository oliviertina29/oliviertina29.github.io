// Target shapes for the particle system. Each returns positions (xyz) and a 0..1 highlight per particle.
import land from './land.js';

let seed = 7;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2832 * rnd());
const make = (n, fn) => {
  const p = new Float32Array(n * 3), h = new Float32Array(n);
  for (let i = 0; i < n; i++) { const [x, y, z, w = 0] = fn(i, n); p.set([x, y, z], i * 3); h[i] = w; }
  return { p, h };
};

// 0. Data core: a rippled sphere crossed by orbiting streams
export const core = n => make(n, i => {
  if (i % 4 === 0) {
    const k = (i / 4) % 3, a = rnd() * 6.2832, r = 2.75 + k * .28 + gauss() * .025;
    const tilt = [.35, -.6, 1.15][k], x = Math.cos(a) * r, z = Math.sin(a) * r;
    return [x, z * Math.sin(tilt) + gauss() * .02, z * Math.cos(tilt), k === 1 && a < 2.4 ? 1 : 0];
  }
  const y = 1 - 2 * (i + .5) / n, a = i * 2.39996, s = Math.sqrt(1 - y * y);
  const x = Math.cos(a) * s, z = Math.sin(a) * s;
  const r = 2.05 + .2 * Math.sin(5 * x + 3 * y) * Math.cos(4 * z - 2 * y) + (rnd() < .12 ? -rnd() * 1.4 : 0);
  return [x * r, y * r, z * r, 0];
});

// 1. Reporting: a dashboard drawn in depth, with KPI tiles, a trend, a gauge and live bars (illustrative shapes, no real figures)
export const trend = x => .75 + .13 * (x + 1.2) + .3 * Math.sin(x * 2.1) * Math.cos(x * .9);
const bars = [.8, 1.15, .95, 1.4, 1.2, 1.65, 1.45, 1.8, 1.55, 2.05];
export const tiles = [-2, 0, 2];
const frame = (cx, cy, w, h) => {
  const t = rnd() * 2 * (w + h);
  return t < w ? [cx - w / 2 + t, cy - h / 2] : t < 2 * w ? [cx - w / 2 + t - w, cy + h / 2]
    : t < 2 * w + h ? [cx - w / 2, cy - h / 2 + t - 2 * w] : [cx + w / 2, cy - h / 2 + t - 2 * w - h];
};
export const dashboard = n => make(n, i => {
  const j = i % 20, z = () => (rnd() - .5) * .03;
  if (j < 3) { const [x, y] = frame(tiles[j], 2.35, 1.8, .85); return [x, y, .25 + z()]; }
  if (j === 3) { const k = i / 20 % 3 | 0, u = rnd(); return [tiles[k] - .7 + u * 1.4 * [.82, .64, .9][k], 2.12 + rnd() * .1, .3 + z(), k === 1 ? 1 : 0]; }
  if (j < 8) { // trend line and the area below it
    const x = -2.9 + rnd() * 3.6, y = trend(x);
    return j < 6 ? [x, y + gauss() * .015, .15 + z(), 1] : [x, y - (y + .15) * Math.pow(rnd(), 1.6), .15 + z()];
  }
  if (j < 11) { // gauge
    const a = rnd() * 6.2832, r = .62 + rnd() * .22, done = a < 4.6;
    return [2 + Math.sin(a) * r, .78 + Math.cos(a) * r, .2 + z() + (done ? .12 : 0), done && j === 8 ? 1 : 0];
  }
  const k = Math.floor(rnd() * 10), w = .4, h = bars[k], f = rnd(); // bars, mostly drawn on their faces
  const x = -2.7 + k * .6, y = -2.75 + rnd() * h, u = (rnd() - .5) * w, v = (rnd() - .5) * w, hot = k === 9 ? 1 : 0;
  return f < .45 ? [x + u, y, w / 2, hot] : f < .7 ? [x + (rnd() < .5 ? -1 : 1) * w / 2, y, v, hot] : f < .88 ? [x + u, -2.75 + h, v, hot] : [x + u, y, -w / 2, hot];
});

// 2. Reconciliation: two ledgers facing each other, unmatched records drift out in the accent colour
export const ledgers = n => {
  const rows = 34, cols = 9;
  return make(n, i => {
    const side = i % 2 ? 1 : -1, row = Math.floor(rnd() * rows), col = Math.floor(rnd() * cols);
    const odd = (row * 7 + (side > 0 ? 3 : 0)) % 17 === 0;
    const w = .16 + .1 * ((row * 13 + col * 7) % 3) / 2;
    const x = side * 1.95 + (col - (cols - 1) / 2) * .27 + (rnd() - .5) * w;
    const y = (row - (rows - 1) / 2) * .165 + (rnd() - .5) * .035;
    return [odd ? x - side * 1.0 : x, y, (odd ? .9 : 0) + side * -.05 + (rnd() - .5) * .05, odd ? 1 : 0];
  });
};

// 3. Agents: specialised nodes around a shared orchestrator
export const agentNodes = Array.from({ length: 7 }, (_, i) => {
  const a = Math.PI / 2 - i * 6.28318 / 7;
  return [Math.cos(a) * 2.6, Math.sin(a) * 2.45, Math.sin(i * 2.1) * .7];
});
export const agents = n => make(n, i => {
  const u = rnd() * 2 - 1, a = rnd() * 6.2832, s = Math.sqrt(1 - u * u);
  if (i % 10 < 3) { const r = .8 + gauss() * .02; return [Math.cos(a) * s * r, u * r, Math.sin(a) * s * r, 0]; }
  if (i % 10 < 8) {
    const k = i % 7, c = agentNodes[k], r = rnd() < .75 ? .36 : .5;
    return [c[0] + Math.cos(a) * s * r, c[1] + u * r, c[2] + Math.sin(a) * s * r, k === 5 ? 1 : 0];
  }
  const k = i % 7, c = agentNodes[k], d = i % 20 < 10 ? [0, 0, 0] : agentNodes[(k + 1) % 7], t = rnd();
  return [0, 1, 2].map(j => c[j] + (d[j] - c[j]) * t + gauss() * .012);
});

// 4. Customer segments: clusters in a 3D feature space
const seg = [[-1.7, 1.25, .3, .5, 5], [1.35, 1.6, -.6, .42, 4], [.2, -.1, .7, .6, 6], [-1.6, -1.6, -.5, .45, 4], [1.9, -1.3, .4, .4, 4]];
export const segments = n => {
  const bag = seg.flatMap((s, k) => Array(s[4]).fill(k));
  return make(n, i => {
    if (i % 9 === 0) { // axes frame
      const t = rnd() * 6 - 3, k = (i / 9) % 3, e = 2.9;
      return k === 0 ? [t, -e, -e * .7] : k === 1 ? [-3, t * .966, -e * .7] : [-3, -e, t * .7];
    }
    const k = bag[Math.floor(rnd() * bag.length)], s = seg[k];
    return [s[0] + gauss() * s[3], s[1] + gauss() * s[3], s[2] + gauss() * s[3], k === 4 ? 1 : 0];
  });
};

// 5. Satellite parcels: a landscape cut into fields with crop rows
export const parcels = n => {
  const out = [];
  const cut = (x, y, w, h, d) => {
    if (d === 0 || (d < 3 && rnd() < .12)) return out.push([x, y, w, h, rnd() < .5, rnd()]);
    const t = .35 + rnd() * .3;
    if (w > h) { cut(x, y, w * t, h, d - 1); cut(x + w * t, y, w * (1 - t), h, d - 1); }
    else { cut(x, y, w, h * t, d - 1); cut(x, y + h * t, w, h * (1 - t), d - 1); }
  };
  cut(-3.4, -2.8, 6.8, 5.6, 5);
  const acc = []; let sum = 0;
  out.forEach(q => acc.push(sum += q[2] * q[3]));
  return make(n, i => {
    const v = rnd() * sum, q = out[acc.findIndex(a => a >= v)], g = .05;
    let u = rnd(), w = rnd();
    const edge = i % 5 === 0;
    if (edge) { if (rnd() < .5) u = rnd() < .5 ? 0 : 1; else w = rnd() < .5 ? 0 : 1; }
    else if (q[4]) u = Math.round(u * q[2] / .11) / Math.max(1, Math.round(q[2] / .11));
    else w = Math.round(w * q[3] / .11) / Math.max(1, Math.round(q[3] / .11));
    const x = q[0] + g + Math.min(1, u) * (q[2] - 2 * g), y = q[1] + g + Math.min(1, w) * (q[3] - 2 * g);
    const z = .16 * Math.sin(x * 1.3) * Math.cos(y * 1.1) + (q[5] > .82 ? .28 : 0);
    return [x, y, z, q[5] > .82 ? 1 : 0];
  });
};

// 6. Journey: Africa and South Asia, framed on West Africa
export const geo = (lon, lat) => [(lon - 6) * .098, (lat - 12) * .102, 0];
export const cities = { Settat: [-7.6, 33], Rabat: [-6.85, 34.02], Bamako: [-8, 12.65], Hyderabad: [78.27, 17.53], Freetown: [-13.23, 8.48] };
export const journey = n => {
  const marks = Object.values(cities);
  return make(n, i => {
    if (i % 50 === 0) {
      const c = geo(...marks[(i / 50) % 5]), a = rnd() * 6.2832, r = Math.sqrt(rnd()) * .085;
      return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, .05, 1];
    }
    const k = (i % (land.length / 2)) * 2, c = geo(land[k], land[k + 1]);
    return [c[0] + gauss() * .009, c[1] + gauss() * .009, gauss() * .015, 0];
  });
};
