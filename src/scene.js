import { WebGLRenderer, Scene, PerspectiveCamera, Group, BufferGeometry, BufferAttribute, Points, ShaderMaterial, AdditiveBlending, Color, Vector3, CatmullRomCurve3 } from 'three';
import * as S from './shapes.js';
import { t } from './i18n.js';

const ICE = new Color('#dfe6ee'), HOT = new Color('#ff4b2b');
const vert = `
attribute vec3 p1,p2,p3,p4,p5,p6,h0,h1; attribute float h2; attribute vec4 r;
uniform float uP,uT,uSize; varying float vH,vA;
vec3 at(int i){return i==0?position:i==1?p1:i==2?p2:i==3?p3:i==4?p4:i==5?p5:p6;}
float heat(int i){return i==0?h0.x:i==1?h0.y:i==2?h0.z:i==3?h1.x:i==4?h1.y:i==5?h1.z:h2;}
vec3 spin(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);}
vec3 pose(int i){
  vec3 p=at(i);
  if(i==0){float w=sin(p.x*2.+uT*.7)*cos(p.y*2.3-uT*.5);p*=1.+.05*w;return spin(p,uT*.12);}
  if(i==1){if(p.y<-.4){float b=floor((p.x+3.)/.6);p.y=-2.75+(p.y+2.75)*(1.+.09*sin(uT*1.1+b*1.7));}return p;}
  if(i==3)return p+vec3(0.,sin(uT*.8+p.x)*.05,0.);
  if(i==4)return spin(p,sin(uT*.15)*.6);
  if(i==5)return p+vec3(0.,0.,sin(p.x*1.6+uT*.6)*.07);
  return p;
}
void main(){
  int i=int(min(floor(uP),5.)); float f=clamp((uP-float(i))*1.7-r.x*.7,0.,1.); f=f*f*(3.-2.*f);
  vec3 p=mix(pose(i),pose(i+1),f);
  float m=sin(f*3.14159);
  vec3 q=p*.9+uT*.05;
  p+=m*(vec3(sin(q.y*2.1+r.y*6.),cos(q.z*1.9+r.z*6.),sin(q.x*2.3+r.w*6.))*.9);
  vH=mix(heat(i),heat(i+1),f);
  vec4 mv=modelViewMatrix*vec4(p,1.);
  float tw=.75+.25*sin(uT*(.6+r.y)+r.z*40.);
  vA=(.35+.5*r.w)*tw*(1.+vH*.6);
  gl_PointSize=uSize*(.7+r.y*.8+vH*.7)/-mv.z;
  gl_Position=projectionMatrix*mv;
}`;
const frag = `
uniform vec3 uIce,uHot; uniform float uFade; varying float vH,vA;
void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.12,d);
gl_FragColor=vec4(mix(uIce,uHot,vH),a*vA*uFade);
#include <colorspace_fragment>
}`;

// Placement of the whole shape for each chapter: side (-1 left, 1 right), rotation x/y, scale
const POSE = [
  { side: 1, rx: .15, ry: 0, s: 1 },
  { side: -1, rx: .12, ry: .42, s: .95 },
  { side: 1, rx: -.06, ry: -.3, s: .9 },
  { side: -1, rx: -.05, ry: .3, s: .98 },
  { side: 1, rx: .22, ry: -.45, s: .95 },
  { side: -1, rx: -.95, ry: 0, s: .98 },
  { side: 1, rx: -.32, ry: -.12, s: 1.12 }
];
const LABELS = [
  ...t.periods.map((x, i) => ({ t: x, k: 1, p: new Vector3(S.tiles[i], 2.68, .3), dy: 0 })),
  ...t.agents.map((x, i) => ({ t: x, k: 3, p: new Vector3(...S.agentNodes[i]), hot: i === 5, dy: 44 })),
  { t: t.internal, k: 2, p: new Vector3(-1.95, 3.1, 0), dy: 0 },
  { t: t.partner, k: 2, p: new Vector3(1.95, 3.1, 0), dy: 0 },
  ...Object.entries(S.cities).map(([x, c]) => ({ t: x, k: 6, p: new Vector3(...S.geo(...c)), city: true, x, ...{ Rabat: { dx: -14, dy: -20 }, Settat: { dx: -14, dy: 2 }, Freetown: { dx: -14, dy: -8 }, Bamako: { dx: 14, dy: -10 }, Hyderabad: { dx: 0, dy: 14 } }[x] }))
];

export function start(canvas, layer, { still, getProgress, isCovered }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  const small = innerWidth < 900, n = small ? 11000 : 26000;
  const scene = new Scene(), cam = new PerspectiveCamera(40, 1, .1, 60), group = new Group();
  scene.add(group);

  const sh = [S.core, S.dashboard, S.ledgers, S.agents, S.segments, S.parcels, S.journey].map(f => f(n));
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(sh[0].p, 3));
  for (let i = 1; i < 7; i++) g.setAttribute('p' + i, new BufferAttribute(sh[i].p, 3));
  const h0 = new Float32Array(n * 3), h1 = new Float32Array(n * 3), r = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { h0[i * 3 + k] = sh[k].h[i]; h1[i * 3 + k] = sh[k + 3].h[i]; }
  for (let i = 0; i < r.length; i++) r[i] = S.rnd();
  g.setAttribute('h0', new BufferAttribute(h0, 3)); g.setAttribute('h1', new BufferAttribute(h1, 3)); g.setAttribute('h2', new BufferAttribute(sh[6].h, 1)); g.setAttribute('r', new BufferAttribute(r, 4));
  const mat = new ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uP: { value: 0 }, uT: { value: 0 }, uSize: { value: 1 }, uFade: { value: 1 }, uIce: { value: ICE }, uHot: { value: HOT } }
  });
  const pts = new Points(g, mat); pts.frustumCulled = false; group.add(pts);

  // Signals: messages between agents, records crossing between ledgers, the route between cities
  const V = a => new Vector3(...a), arc = (a, b, z) => new CatmullRomCurve3([V(a), V(a).lerp(V(b), .5).add(new Vector3(0, 0, z)), V(b)]);
  const c = Object.values(S.cities).map(x => S.geo(...x));
  const paths = {
    1: [new CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => { const x = -2.9 + i * 3.6 / 23; return new Vector3(x, S.trend(x), .2); }))],
    2: Array.from({ length: 14 }, (_, i) => arc([-1, (i - 6.5) * .4, 0], [1, (i - 6.5) * .4, 0], .5)),
    3: S.agentNodes.flatMap((a, i) => [arc(a, S.agentNodes[(i + 1) % 7], .5), arc([0, 0, 0], a, .3)]),
    6: [arc(c[0], c[1], .15), arc(c[1], c[2], .9), arc(c[2], c[3], 3), arc(c[3], c[2], 1.6), arc(c[2], c[4], .35)]
  };
  const m = 420, sp = new Float32Array(m * 3), sg = new BufferGeometry();
  sg.setAttribute('position', new BufferAttribute(sp, 3));
  const smat = new ShaderMaterial({
    vertexShader: 'uniform float uSize;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=uSize*1.5/-v.z;gl_Position=projectionMatrix*v;}',
    fragmentShader: frag.replace('varying float vH,vA;', '').replace('a*vA*uFade', 'a*uFade').replace('mix(uIce,uHot,vH)', 'uHot'),
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uSize: mat.uniforms.uSize, uFade: { value: 0 }, uIce: mat.uniforms.uIce, uHot: mat.uniforms.uHot }
  });
  const sig = new Points(sg, smat); sig.frustumCulled = false; group.add(sig);

  const tags = LABELS.map(l => {
    const el = document.createElement('span');
    el.textContent = l.t; el.className = 'tag3d' + (l.hot ? ' hot' : '') + (l.city ? ' city' : '');
    layer.append(el); return { ...l, el };
  });

  let W, H, wide, shift, scale, midY;
  const size = () => {
    W = canvas.clientWidth; H = canvas.clientHeight; wide = W >= 900;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, wide ? 1.75 : 2)); renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.position.z = 11; cam.updateProjectionMatrix();
    const vw = 8 * cam.aspect;
    shift = wide ? vw * .24 : 0; // On phones the shape is centred in the free space between the header and the text, which starts at 62vh
    const top = (document.querySelector('header')?.offsetHeight || 72) + 8, free = Math.max(.5, (H * .61 - top) * 8 / H);
    midY = 4 - (top + H * .61) * 4 / H;
    scale = wide ? Math.min(1, vw * .43 / 6.4) : Math.min(.62, vw / 7.2, free / 7.4);
    mat.uniforms.uSize.value = renderer.getPixelRatio() * H * (wide ? .034 : .026);
  };
  size(); addEventListener('resize', () => { size(); if (still) frame(0); });

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!still) addEventListener('pointermove', e => { mouse.tx = e.clientX / W - .5; mouse.ty = e.clientY / H - .5; }, { passive: true });

  let P = getProgress(), T = 0, last = 0, v = new Vector3(), focus = null, zoom = 0;
  const L = (a, b, t) => a + (b - a) * t;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (!still) T += dt;
    P = still ? Math.round(getProgress()) : P + (getProgress() - P) * (1 - Math.exp(-dt * 7));
    const i = Math.min(5, Math.floor(P)), f = P - i, e = f * f * (3 - 2 * f), a = POSE[i], b = POSE[i + 1];
    mouse.x += (mouse.tx - mouse.x) * .05; mouse.y += (mouse.ty - mouse.y) * .05;
    group.position.set(L(a.side, b.side, e) * shift, wide ? 0 : L(1.75, midY, Math.min(1, P)), 0);
    group.rotation.set(L(a.rx, b.rx, e) + mouse.y * .25, L(a.ry, b.ry, e) + mouse.x * .4 + (still ? 0 : Math.sin(T * .25) * .06), 0);
    group.scale.setScalar(L(a.s, b.s, e) * scale);
    // The map pulls back to show South Asia when the training in India is being read
    const far = !wide || focus === 'Hyderabad' ? 1 : 0;
    zoom = still ? far : zoom + (far - zoom) * (1 - Math.exp(-dt * 3));
    const out = zoom * Math.max(0, Math.min(1, P - 5));
    group.scale.multiplyScalar(1 - .5 * out); group.position.x -= 3.1 * group.scale.x * out;
    mat.uniforms.uP.value = P; mat.uniforms.uT.value = T;

    const k = Math.round(P), near = Math.max(0, 1 - Math.abs(P - k) * 4), set = paths[k];
    smat.uniforms.uFade.value = set ? near * .9 : 0;
    if (set && near > 0) {
      for (let j = 0; j < m; j++) {
        const path = set[j % set.length], dense = k === 6;
        const t = dense ? (j / m) : (T * .22 + (j % set.length) * .37 + Math.floor(j / set.length) * .006) % 1;
        path.getPoint(t, v); sp[j * 3] = v.x; sp[j * 3 + 1] = v.y; sp[j * 3 + 2] = v.z;
      }
      sg.attributes.position.needsUpdate = true;
    }
    group.updateMatrixWorld();
    for (const t of tags) {
      const o = !wide && t.x === 'Settat' ? 0 : Math.max(0, 1 - Math.abs(P - t.k) * 5);
      t.el.style.opacity = o;
      if (o > 0) {
        v.copy(t.p).applyMatrix4(group.matrixWorld).project(cam);
        const dy = t.dy * (t.city ? 1 : wide ? 1.15 : .8);
        t.el.classList.toggle('on', !!t.city && t.x === focus);
        // Side of the point where the label sits; phones have no room on the left
        const dx = t.dx ? (wide ? t.dx : 14) : 0, w = t.el.offsetWidth;
        const x = (v.x + 1) * W / 2 + dx - (dx > 0 ? 0 : dx < 0 ? w : w / 2);
        t.el.style.transform = `translate(${Math.max(8, Math.min(W - w - 8, x))}px,${(1 - v.y) * H / 2 + (!wide && t.x === 'Freetown' ? 4 : dy)}px)`;
      }
    }
    renderer.render(scene, cam);
  }
  const loop = now => { if (!isCovered() && !document.hidden) frame(now); requestAnimationFrame(loop); };
  if (still) { frame(0); addEventListener('scroll', () => frame(0), { passive: true }); } else requestAnimationFrame(loop);
  return { focus: c => { focus = c; if (still) frame(0); } };
}
