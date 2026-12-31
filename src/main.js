import { start } from './scene.js';
import './demo.js';
import './life.js';
import { t } from './i18n.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Scroll position expressed in chapters: 0 = hero ... 6 = journey
const chapters = $$('[data-chapter]'), after = $('#after');
let tops = [], end = 0;
const measure = () => { tops = chapters.map(c => c.getBoundingClientRect().top + scrollY); end = after.getBoundingClientRect().top + scrollY; };
measure(); addEventListener('resize', measure); addEventListener('load', measure); document.fonts?.ready.then(measure);
new ResizeObserver(measure).observe(document.body);
const smooth = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const getProgress = () => {
  const h = innerHeight;
  return tops.slice(1).reduce((s, y) => s + smooth((scrollY - y + h * .85) / (h * .75)), 0);
};

let scene;
try {
  scene = start($('#scene'), $('#labels'), { still, getProgress, isCovered: () => scrollY > end + 10 });
} catch (_) { document.documentElement.classList.add('no-gl'); }

// Journey: the job being read lights up its city
const jobs = new IntersectionObserver(es => es.forEach(e => {
  e.target.classList.toggle('now', e.isIntersecting);
  if (e.isIntersecting) scene?.focus(e.target.dataset.city);
}), { rootMargin: '-45% 0px -45% 0px' });
$$('.job').forEach(j => jobs.observe(j));

// Solid header once past the hero
const head = $('header');
const solid = () => head.classList.toggle('solid', scrollY > innerHeight * .5);
solid(); addEventListener('scroll', solid, { passive: true });

// Current section in the navigation
const links = $$('#nav a');
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + e.target.id));
}), { rootMargin: '-40% 0px -55% 0px' });
$$('main section').forEach(s => spy.observe(s));

// The language switch opens the same section in the other language
$('#lang').addEventListener('click', e => {
  const now = $$('main section').filter(s => s.getBoundingClientRect().top < innerHeight * .5).pop();
  if (now) e.currentTarget.hash = now.id;
});

// Mobile menu
const nav = $('#nav'), menu = $('#menu');
const setMenu = o => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); menu.textContent = o ? t.close : 'Menu'; };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', () => setMenu(false));
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

// Contact form
const form = $('#form'), status = $('#status');
form.addEventListener('submit', async e => {
  e.preventDefault();
  const btn = form.querySelector('button'); btn.disabled = true; status.textContent = t.sending;
  try {
    const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!r.ok) throw 0;
    form.reset(); status.textContent = t.sent;
  } catch (_) { status.textContent = t.failed; }
  btn.disabled = false;
});
