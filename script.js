const root = document.documentElement;

// Theme
const themeBtn = document.getElementById('theme');
const label = () => { themeBtn.textContent = root.dataset.theme === 'dark' ? 'Light' : 'Dark'; };
label();
themeBtn.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (_) {}
  label();
  if (still) draw();
});

// Mobile menu
const nav = document.getElementById('nav');
const menu = document.getElementById('menu');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', () => setMenu(false));

// Contact form
const form = document.getElementById('form');
const status = document.getElementById('status');
form.addEventListener('submit', async e => {
  e.preventDefault();
  const btn = form.querySelector('button');
  btn.disabled = true;
  status.textContent = 'Sending…';
  try {
    const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(r.status);
    form.reset();
    status.textContent = 'Message sent. Thank you!';
  } catch (_) {
    status.textContent = 'The message could not be sent. Please try again or reach me on LinkedIn.';
  }
  btn.disabled = false;
});

// Hero network background
const canvas = document.getElementById('net');
const ctx = canvas.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let w, h, pts = [], visible = true, frame = 0;
function size() {
  const d = Math.min(devicePixelRatio || 1, 2);
  w = canvas.clientWidth; h = canvas.clientHeight;
  canvas.width = w * d; canvas.height = h * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  pts = Array.from({ length: Math.min(60, Math.round(w / 20)) }, () => ({
    x: Math.random() * w, y: Math.random() * h,
    vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25
  }));
  if (still) draw();
}
function draw() {
  const c = getComputedStyle(root).getPropertyValue('--net');
  ctx.clearRect(0, 0, w, h);
  pts.forEach((p, i) => {
    ctx.fillStyle = `rgba(${c},.35)`;
    ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, 7); ctx.fill();
    for (let j = i + 1; j < pts.length; j++) {
      const q = pts[j], dist = Math.hypot(p.x - q.x, p.y - q.y);
      if (dist < 150) {
        ctx.strokeStyle = `rgba(${c},${.16 * (1 - dist / 150)})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
    }
  });
}
function loop() {
  for (const p of pts) {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > w) p.vx *= -1;
    if (p.y < 0 || p.y > h) p.vy *= -1;
  }
  draw();
  frame = visible ? requestAnimationFrame(loop) : 0;
}
addEventListener('resize', size);
size();
if (!still) {
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !frame) frame = requestAnimationFrame(loop);
  }).observe(canvas);
}
