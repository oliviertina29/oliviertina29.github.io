// Personal section: a walk through photos in depth, then a bass that can be played
import { t } from './i18n.js';
const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// --- Walk through the photos
const life = $('#life'), stage = life.querySelector('.stage'), shots = [...life.querySelectorAll('.shot')];
if (!still) {
  life.classList.add('fly');
  life.style.height = shots.length * 85 + 100 + 'vh';
  life.querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
  const GAP = 1500, m = { x: 0, y: 0, tx: 0, ty: 0 };
  let cam = 0, on = false;
  stage.addEventListener('pointermove', e => { m.tx = e.clientX / innerWidth - .5; m.ty = e.clientY / innerHeight - .5; }, { passive: true });
  const target = () => {
    const r = life.getBoundingClientRect();
    return Math.max(0, Math.min(1, -r.top / (r.height - innerHeight))) * (shots.length - 1) * GAP;
  };
  const step = () => {
    if (!on) return;
    cam += (target() - cam) * .14; m.x += (m.tx - m.x) * .06; m.y += (m.ty - m.y) * .06;
    const narrow = innerWidth < 900;
    shots.forEach((s, i) => {
      const z = cam - i * GAP, a = Math.min(1, Math.max(0, (z + 2300) / 1500)) * Math.min(1, Math.max(0, (620 - z) / 420));
      s.style.visibility = a > .01 ? 'visible' : 'hidden';
      if (a <= .01) return;
      const x = +s.dataset.x * (narrow ? .25 : 1), y = +s.dataset.y;
      s.style.opacity = a; s.style.zIndex = 100 - i;
      s.style.transform = `translate(-50%,-50%) perspective(1100px) translate3d(calc(${x}vw + ${-m.x * 60}px),calc(${y}vh + ${-m.y * 40}px),${z}px) rotateY(${(narrow ? -x * .8 : -x * .45) * Math.min(1, Math.abs(z) / 900) + m.x * 6}deg)`;
    });
    requestAnimationFrame(step);
  };
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { cam = target(); step(); } }).observe(life);
}

// --- Bass: four strings, one octave above a real one so that phone speakers can play them
const box = $('#bass'), svg = $('#strings'), NOTES = [82.41, 110, 146.83, 196];
let audio;
function sound(i, power = 1) {
  audio ||= new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  const now = audio.currentTime, out = audio.createGain(), low = audio.createBiquadFilter();
  low.type = 'lowpass'; low.frequency.setValueAtTime(1500, now); low.frequency.exponentialRampToValueAtTime(260, now + .7);
  out.gain.setValueAtTime(0, now); out.gain.linearRampToValueAtTime(.3 * power, now + .006); out.gain.exponentialRampToValueAtTime(.0008, now + 1.9);
  [['triangle', 1, .8], ['sawtooth', 1, .35], ['sine', 2, .25]].forEach(([type, k, g]) => {
    const o = audio.createOscillator(), v = audio.createGain();
    o.type = type; o.frequency.value = NOTES[i] * k; v.gain.value = g; o.connect(v).connect(low); o.start(now); o.stop(now + 2);
  });
  low.connect(out).connect(audio.destination);
}
const NS = 'http://www.w3.org/2000/svg';
const strings = NOTES.map((_, i) => {
  const el = document.createElementNS(NS, 'path');
  el.setAttribute('fill', 'none'); el.setAttribute('stroke', '#0c0d10'); el.setAttribute('stroke-width', 7 - i * 1.4);
  svg.append(el); return { el, amp: 0, x: .5, y: 0 };
});
let W = 0, H = 0, live = false, clock = 0;
const line = s => {
  const d = Math.sin(clock * 1.1) * s.amp;
  s.el.setAttribute('d', `M0 ${s.y}Q${W * s.x} ${s.y + d * 2} ${W} ${s.y}`);
};
new ResizeObserver(() => {
  W = box.clientWidth; H = box.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  strings.forEach((s, i) => { s.y = H * (.46 + i * .1); line(s); });
}).observe(box);
function vibrate() {
  clock++; live = false;
  strings.forEach(s => { s.amp *= .955; if (s.amp < .3) s.amp = 0; else live = true; line(s); });
  if (live) requestAnimationFrame(vibrate);
}
function pluck(i, x = .5, power = 1) {
  sound(i, power);
  if (still) return;
  strings[i].amp = 16 * power + 8; strings[i].x = Math.min(.85, Math.max(.15, x));
  if (!live) { live = true; requestAnimationFrame(vibrate); }
}
let last = null;
const pos = e => { const r = box.getBoundingClientRect(); return { x: (e.clientX - r.left) / W, y: e.clientY - r.top }; };
box.addEventListener('pointerdown', e => {
  if (e.target.closest('button')) return;
  last = pos(e);
  const i = strings.reduce((b, s, k) => Math.abs(s.y - last.y) < Math.abs(strings[b].y - last.y) ? k : b, 0);
  if (Math.abs(strings[i].y - last.y) < H * .05) pluck(i, last.x);
});
box.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse' && !audio) return;          // browsers need a first click before any sound
  const p = pos(e);
  if (last) strings.forEach((s, i) => { if ((last.y - s.y) * (p.y - s.y) < 0) pluck(i, p.x, Math.min(1, .5 + Math.abs(p.y - last.y) / 40)); });
  last = p;
});
box.addEventListener('pointerleave', () => { last = null; });
box.querySelectorAll('button').forEach(b => b.addEventListener('click', () => pluck(+b.dataset.s)));
let seen = false;
new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .3 }).observe(box);
addEventListener('keydown', e => {
  if (!seen || e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  const i = { a: 0, q: 0, s: 1, d: 2, f: 3 }[e.key.toLowerCase()];   // Q for French keyboards
  if (i !== undefined) pluck(i);
});

// --- Jam video: plays silently on screen, sound on request
const jam = $('#jam'), btn = $('#jam-sound');
new IntersectionObserver(([e]) => { if (e.isIntersecting && (!still || !jam.muted)) jam.play().catch(() => {}); else jam.pause(); }, { threshold: .35 }).observe(jam);
btn.addEventListener('click', () => { jam.muted = !jam.muted; btn.textContent = jam.muted ? t.soundOn : t.soundOff; if (!jam.muted || !still) jam.play().catch(() => {}); });
