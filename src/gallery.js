// Personal photos on a curved 3D wall: native scrolling, drag with a mouse, arrows or keyboard
const ring = document.getElementById('ring'), figs = [...ring.children];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let queued = false;
function bend() {
  queued = false;
  const mid = ring.scrollLeft + ring.clientWidth / 2;
  const at = figs.map(f => (f.offsetLeft + f.offsetWidth / 2 - mid) / ring.clientWidth);
  figs.forEach((f, i) => {
    const d = Math.max(-1, Math.min(1, at[i]));
    f.style.transform = still ? '' : `translateX(${-d * 13}vw) perspective(1100px) rotateY(${-d * 58}deg) translateZ(${-Math.abs(d) * 190}px)`;
    f.style.opacity = 1 - Math.abs(d) * .45;
  });
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(bend); } };
ring.addEventListener('scroll', queue, { passive: true });
new ResizeObserver(queue).observe(ring);

const current = () => {
  const mid = ring.scrollLeft + ring.clientWidth / 2;
  return figs.reduce((b, f, i) => Math.abs(f.offsetLeft + f.offsetWidth / 2 - mid) < Math.abs(figs[b].offsetLeft + figs[b].offsetWidth / 2 - mid) ? i : b, 0);
};
const go = (i, behavior = still ? 'auto' : 'smooth') => {
  const f = figs[Math.max(0, Math.min(figs.length - 1, i))];
  ring.scrollTo({ left: f.offsetLeft + f.offsetWidth / 2 - ring.clientWidth / 2, behavior });
};
document.getElementById('g-prev').onclick = () => go(current() - 1);
document.getElementById('g-next').onclick = () => go(current() + 1);
ring.addEventListener('keydown', e => {
  if (e.target !== ring) return;
  const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (s) { e.preventDefault(); go(current() + s); }
});

let from = null;
ring.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || e.button || e.target.tagName === 'VIDEO') return;
  from = { x: e.clientX, left: ring.scrollLeft }; ring.classList.add('drag'); ring.setPointerCapture(e.pointerId);
});
ring.addEventListener('pointermove', e => { if (from) ring.scrollLeft = from.left - (e.clientX - from.x); });
const drop = () => { if (from) { from = null; const i = current(); go(i); setTimeout(() => ring.classList.remove('drag'), 400); } };
ring.addEventListener('pointerup', drop); ring.addEventListener('pointercancel', drop);

go(1, 'auto'); queue();
