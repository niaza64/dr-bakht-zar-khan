/* 3D hero: a particle brain and spine, with an MRI scan ring and nerve signals.
   Needs three.js (r149 UMD). Falls back to the SVG drawing if WebGL is not available. */
(() => {
const host = document.querySelector(".hero-fig");
if (!host || !window.THREE) return;
const T = window.THREE;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const small = matchMedia("(max-width: 760px)").matches;

let renderer;
try {
  renderer = new T.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: "high-performance" });
  if (!renderer.getContext()) return;
} catch (e) { return; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.6 : 2));
renderer.setClearColor(0x000000, 0);
const canvas = renderer.domElement;
canvas.className = "neuro3d";
canvas.setAttribute("aria-hidden", "true");
host.appendChild(canvas);
host.classList.add("is-3d");

const scene = new T.Scene();
const camera = new T.PerspectiveCamera(32, 1, 0.1, 100);
const axis = new T.Group();
scene.add(axis);

/* ---------- helpers ---------- */
let seed = 20261211;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const lerp = (a, b, t) => a + (b - a) * t;
function noise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  return lerp(
    lerp(lerp(hash(xi, yi, zi), hash(xi + 1, yi, zi), u), lerp(hash(xi, yi + 1, zi), hash(xi + 1, yi + 1, zi), u), v),
    lerp(lerp(hash(xi, yi, zi + 1), hash(xi + 1, yi, zi + 1), u), lerp(hash(xi, yi + 1, zi + 1), hash(xi + 1, yi + 1, zi + 1), u), v), w);
}
function ridge(x, y, z) {
  let n = 0, a = 0.55, f = 1;
  for (let i = 0; i < 3; i++) { n += a * (1 - Math.abs(noise(x * f, y * f, z * f) * 2 - 1)); f *= 2.05; a *= 0.5; }
  return n;
}
const dir = () => { const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u); return [s * Math.cos(th), u, s * Math.sin(th)]; };

const P = [], G = [], K = []; // positions, glow, kind (0 brain, 1 cerebellum, 2 stem/cord, 3 bone, 4 nerve)
const push = (x, y, z, g, k) => { P.push(x, y, z); G.push(g); K.push(k); };
const Q = small ? 0.55 : 1;

/* ---------- brain (two hemispheres with folded cortex) ---------- */
const segD = (px, py, ax, ay, bx, by) => {
  const vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy)));
  return Math.hypot(px - ax - t * vx, py - ay - t * vy);
};
for (let i = 0, n = Math.round(11000 * Q); i < n; i++) {
  const [dx, dy, dz] = dir();
  let x = dx * 1.8, y, z = dz * 1.28;
  if (dy >= 0) y = dy * 1.42 * (1 - 0.14 * Math.max(0, dx) ** 2);    // dome, lower over the forehead
  else {
    const temporal = Math.exp(-(((x - 0.35) / 0.75) ** 2));          // temporal lobes hang at the sides
    const side = Math.min(1, Math.abs(dz) / 0.75);                   // underside rises at the midline
    y = dy * (0.42 + 0.5 * temporal) * (0.45 + 0.55 * side);
  }
  const g = ridge(x * 1.7 + 3.1, y * 1.7, z * 1.7);
  const k = 1 + (g - 0.42) * 0.17;
  x *= k; y *= k; z *= k;
  z += Math.sign(z || 1) * (0.05 + Math.max(0, y) * 0.05);           // gap between hemispheres
  // Sylvian fissure (separates the temporal lobe) and central sulcus, on the outer surface
  if (Math.abs(z) > 0.62 && segD(x, y, 1.25, -0.22, -0.25, 0.32) < 0.075) { i--; continue; }
  if (y > 0.25 && segD(x, y, 0.05, 1.35, 0.5, 0.3) < 0.045) { i--; continue; }
  push(x, y + 0.62, z, Math.min(1, Math.max(0, (g - 0.3) * 1.6)), 0);
}
/* cerebellum with fine horizontal folds */
for (let i = 0, n = Math.round(2200 * Q); i < n; i++) {
  const [dx, dy, dz] = dir();
  const f = 0.5 + 0.5 * Math.sin(dy * 26 + dx * 3), r = 1 + f * 0.04;   // folia
  push(-1.0 + dx * 0.62 * r, -0.1 + dy * 0.36 * r, dz * 0.88 * r, f * 0.8, 1);
}

/* ---------- brainstem, cord, vertebrae, nerves ---------- */
const cord = new T.CatmullRomCurve3([
  new T.Vector3(-0.2, 0.55, 0), new T.Vector3(-0.32, -0.3, 0), new T.Vector3(-0.3, -1.3, 0),
  new T.Vector3(-0.2, -2.6, 0), new T.Vector3(-0.3, -3.9, 0), new T.Vector3(-0.55, -5.2, 0), new T.Vector3(-0.35, -6.6, 0)
]);
const tubePts = (curve, r0, r1, n, kind, glow, t0 = 0, t1 = 1) => {
  for (let i = 0; i < n; i++) {
    const t = lerp(t0, t1, rnd()), p = curve.getPointAt(t), a = rnd() * Math.PI * 2, r = lerp(r0, r1, (t - t0) / (t1 - t0 || 1));
    push(p.x + Math.cos(a) * r * 0.9, p.y, p.z + Math.sin(a) * r, glow, kind);
  }
};
tubePts(cord, 0.26, 0.17, Math.round(1100 * Q), 2, 0.7, 0.04, 0.2);   // brainstem
tubePts(cord, 0.09, 0.07, Math.round(1400 * Q), 2, 1, 0.2, 1);        // spinal cord

const nerves = [], branches = [];
const levels = 15;
for (let i = 0; i < levels; i++) {
  const t = 0.24 + (i / (levels - 1)) * 0.72;
  const c = cord.getPointAt(t), tan = cord.getTangentAt(t);
  const h = 0.3 - i * 0.003;
  // vertebral body in front of the cord (towards +x), a short cylinder
  const bx = c.x + 0.42, bh = h * 0.62, br = 0.3 + i * 0.008;
  for (let j = 0, n = Math.round(230 * Q); j < n; j++) {
    const a = rnd() * Math.PI * 2, top = rnd() < 0.3;
    const rr = top ? Math.sqrt(rnd()) * br : br;
    const yy = top ? (rnd() < 0.5 ? -bh / 2 : bh / 2) : (rnd() - 0.5) * bh;
    push(bx + Math.cos(a) * rr * 0.85, c.y + yy, Math.sin(a) * rr, top ? 0.9 : 0.55, 3);
  }
  // disc between bodies
  for (let j = 0, n = Math.round(60 * Q); j < n; j++) {
    const a = rnd() * Math.PI * 2;
    push(bx + Math.cos(a) * br * 0.8, c.y - h / 2, Math.sin(a) * br * 0.95, 1, 2);
  }
  // spinous process (back, -x, angled down) and transverse processes (sides)
  for (let j = 0, n = Math.round(70 * Q); j < n; j++) {
    const s = rnd();
    push(c.x - 0.12 - s * 0.26, c.y - s * 0.1 + (rnd() - 0.5) * 0.06, (rnd() - 0.5) * 0.08, 0.25, 3);
    const side = rnd() < 0.5 ? -1 : 1;
    push(c.x + 0.02 + (rnd() - 0.5) * 0.08, c.y + (rnd() - 0.5) * 0.06, side * (0.14 + rnd() * 0.3), 0.5, 3);
  }
  // spinal nerves: leave the cord, sweep forward and down around the body, then branch
  [-1, 1].forEach(side => {
    const lower = i / (levels - 1);                         // 0 at the neck, 1 at the lower back
    const len = 1.0 + rnd() * 0.5 + lower * 0.9;
    const fwd = 0.9 - lower * 0.5;                          // neck nerves sweep forward (to the arms), lower ones run down (to the legs)
    const nc = new T.CatmullRomCurve3([
      new T.Vector3(c.x, c.y, 0),
      new T.Vector3(c.x + 0.08, c.y - 0.1, side * 0.36),
      new T.Vector3(c.x + 0.35 * fwd + 0.25, c.y - 0.35 - len * 0.25, side * (0.65 + len * 0.3)),
      new T.Vector3(c.x + 0.9 * fwd + 0.35, c.y - 0.6 - len * 0.7, side * (0.85 + len * 0.55)),
      new T.Vector3(c.x + 1.3 * fwd + 0.4, c.y - 0.8 - len * 1.25, side * (0.95 + len * 0.7))
    ]);
    nerves.push(nc);
    const fiber = (curve, n, w, glow) => {
      for (let j = 0; j < n; j++) {
        const u = rnd(), p = curve.getPointAt(u), taper = w * (1 - u * 0.6);
        push(p.x + (rnd() - 0.5) * taper, p.y + (rnd() - 0.5) * taper, p.z + (rnd() - 0.5) * taper, glow * (1 - u * 0.45), 4);
      }
    };
    fiber(nc, Math.round(240 * Q), 0.032, 1.0);
    // two finer branches splitting off along the way
    [0.4, 0.68].forEach(bt => {
      const b0 = nc.getPointAt(bt), tan = nc.getTangentAt(bt);
      const bl = 0.45 + rnd() * 0.5;
      const bc = new T.CatmullRomCurve3([
        b0.clone(),
        new T.Vector3(b0.x + tan.x * bl * 0.5 + 0.15, b0.y + tan.y * bl * 0.5 - 0.05, b0.z + side * bl * 0.25),
        new T.Vector3(b0.x + tan.x * bl + 0.35 * (rnd() - 0.3), b0.y + tan.y * bl - 0.2, b0.z + side * bl * 0.6)
      ]);
      branches.push(bc);
      fiber(bc, Math.round(80 * Q), 0.022, 0.85);
    });
  });
}

/* ---------- particle cloud ---------- */
const N = G.length, BRAIN_N = Math.round(11000 * Q);
const geo = new T.BufferGeometry();
const start = new Float32Array(N * 3), rand = new Float32Array(N);
for (let i = 0; i < N; i++) {
  // particles begin in a wide swirl below and spiral up into place
  const a = rnd() * Math.PI * 2, r = 3 + rnd() * 5;
  start[i * 3] = Math.cos(a) * r; start[i * 3 + 1] = -7.5 + rnd() * 4.5; start[i * 3 + 2] = Math.sin(a) * r;
  rand[i] = rnd();
}
geo.setAttribute("position", new T.Float32BufferAttribute(P, 3));
geo.setAttribute("aStart", new T.BufferAttribute(start, 3));
geo.setAttribute("aRand", new T.BufferAttribute(rand, 1));
geo.setAttribute("aGlow", new T.Float32BufferAttribute(G, 1));
geo.setAttribute("aKind", new T.Float32BufferAttribute(K, 1));

const uni = {
  uTime: { value: 0 }, uIntro: { value: reduce ? 1 : 0 }, uScan: { value: 1.2 },
  uSize: { value: small ? 30 : 34 }, uPR: { value: renderer.getPixelRatio() },
  uPointer: { value: new T.Vector2(9, 9) }, uAspect: { value: 1 }, uHover: { value: 0 }, uDist: { value: 11.7 },
  uHalo: { value: 0 }, uAlpha: { value: 1 },
  uBrain: { value: new T.Color("#8fe3cf") }, uBone: { value: new T.Color("#c6f3e8") },
  uNerve: { value: new T.Color("#5fd0bd") }, uGold: { value: new T.Color("#f4d27a") }, uScanC: { value: new T.Color("#ffffff") }
};
const VERT = `
  uniform float uTime, uIntro, uScan, uSize, uPR, uAspect, uHover, uHalo, uDist;
  uniform vec2 uPointer;
  attribute vec3 aStart; attribute float aRand, aGlow, aKind;
  varying float vA, vScan, vKind, vHot;
  void main(){
    // assemble from the spine upward, like a signal rising to the brain
    float delay = clamp((position.y + 6.8) / 8.8, 0.0, 1.0);
    float k = clamp(uIntro * 1.7 - delay * 0.55 - aRand * 0.15, 0.0, 1.0);
    k = 1.0 - pow(1.0 - k, 4.0);
    vec3 p = mix(aStart, position, k);
    float sw = (1.0 - k) * (2.2 + aRand * 2.0);
    float cs = cos(sw), sn = sin(sw);
    p.xz = mat2(cs, -sn, sn, cs) * p.xz;
    // slow organic drift
    p += 0.018 * vec3(sin(uTime * 0.7 + position.y * 2.1 + aRand * 6.28), sin(uTime * 0.6 + position.z * 2.3 + aRand * 3.1), cos(uTime * 0.8 + position.x * 1.9));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * mv;
    vec2 ndc = clip.xy / clip.w;
    float hot = uHover * smoothstep(0.3, 0.0, length((ndc - uPointer) * vec2(uAspect, 1.0))) * k;
    float s = exp(-pow((position.y - uScan) * 10.0, 2.0)) * k * (1.0 - uHalo);
    float depth = smoothstep(uDist + 2.4, uDist - 2.0, -mv.z);
    vScan = s; vKind = aKind; vHot = hot;
    float nerve = step(3.5, aKind);
    vA = (0.16 + aGlow * 0.46) * (0.3 + 0.7 * k) * (0.35 + 0.65 * depth) * (1.0 + nerve * 1.1);
    gl_PointSize = uSize * uPR * (0.5 + aRand * 0.7 + s * 0.35 + aGlow * 0.25 + hot * 1.4) / -mv.z * (1.0 + uHalo * 2.6);
    gl_Position = clip;
  }`;
const FRAG = `
  uniform vec3 uBrain, uBone, uNerve, uGold, uScanC;
  uniform float uHalo, uAlpha;
  varying float vA, vScan, vKind, vHot;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = uHalo > 0.5 ? pow(1.0 - d * 2.0, 2.2) : smoothstep(0.5, 0.05, d);
    vec3 c = vKind < 1.5 ? uBrain : (vKind < 2.5 ? uNerve : (vKind < 3.5 ? uBone : uGold));
    c = mix(c, uScanC, clamp(vScan * 0.55 + vHot * 0.6, 0.0, 1.0));
    gl_FragColor = vec4(c, a * vA * (0.55 + vScan * 0.12 + vHot * 0.7) * uAlpha);
  }`;
const pointMat = u => new T.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
axis.add(new T.Points(geo, pointMat(uni)));

/* soft glow pass: the same brain particles drawn large and faint, a bloom that works in every browser */
const haloGeo = new T.BufferGeometry();
["position", "aStart", "aRand", "aGlow", "aKind"].forEach(n => haloGeo.setAttribute(n, geo.getAttribute(n)));
haloGeo.setDrawRange(0, BRAIN_N);
const halo = new T.Points(haloGeo, pointMat(Object.assign({}, uni, { uHalo: { value: 1 }, uAlpha: { value: 0.07 } })));
axis.add(halo);

/* ---------- neural web inside the brain ---------- */
const web = (() => {
  const pts = [];
  for (let i = 0; i < (small ? 260 : 480); i++) {
    const idx = Math.floor(rnd() * BRAIN_N) * 3;
    pts.push(new T.Vector3(P[idx] * 0.86, (P[idx + 1] - 0.62) * 0.86 + 0.62, P[idx + 2] * 0.86));
  }
  const seg = [];
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
    if (pts[i].distanceTo(pts[j]) < 0.42 && seg.length < 9000) seg.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
  }
  const lg = new T.BufferGeometry(); lg.setAttribute("position", new T.Float32BufferAttribute(seg, 3));
  const m = new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0x9be7c7, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
  axis.add(m); return m;
})();

/* ---------- MRI scan ring: a sharp line with a soft glow around it ---------- */
const ringMat = o => new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false });
const ring = new T.Mesh(new T.TorusGeometry(1, 0.0075, 8, 160), ringMat());
const ringGlow = new T.Mesh(new T.TorusGeometry(1, 0.045, 8, 160), ringMat());
ring.rotation.x = ringGlow.rotation.x = Math.PI / 2;
axis.add(ring, ringGlow);

/* ---------- nerve signals: comets with fading trails ---------- */
const paths = [cord, ...nerves, ...branches.filter((_, i) => i % 3 === 0)];
for (let i = 0; i < 6; i++) {
  const ix = Math.floor(rnd() * BRAIN_N) * 3;
  paths.push(new T.CatmullRomCurve3([new T.Vector3(P[ix], P[ix + 1], P[ix + 2]), new T.Vector3(P[ix] * 0.4, 0.9, P[ix + 2] * 0.3), new T.Vector3(-0.2, 0.55, 0), new T.Vector3(-0.32, -0.3, 0)]));
}
const PULSES = small ? 20 : 36, TRAIL = 5;
const pulse = [];
for (let i = 0; i < PULSES; i++) pulse.push({ path: i % 3 === 0 ? 0 : 1 + Math.floor(rnd() * (paths.length - 1)), off: rnd(), speed: 0.1 + rnd() * 0.16 });
const pPos = new Float32Array(PULSES * TRAIL * 3), pFade = new Float32Array(PULSES * TRAIL);
for (let i = 0; i < PULSES; i++) for (let j = 0; j < TRAIL; j++) pFade[i * TRAIL + j] = Math.pow(1 - j / TRAIL, 1.6);
const pGeo = new T.BufferGeometry();
pGeo.setAttribute("position", new T.BufferAttribute(pPos, 3));
pGeo.setAttribute("aFade", new T.BufferAttribute(pFade, 1));
const pUni = { uPR: uni.uPR, uOp: { value: 0 }, uS: { value: small ? 80 : 72 } };
axis.add(new T.Points(pGeo, new T.ShaderMaterial({
  uniforms: pUni, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: `uniform float uPR, uS; attribute float aFade; varying float vF;
    void main(){ vF = aFade; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = uS * uPR * (0.3 + aFade * 0.7) / -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float uOp; varying float vF;
    void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; float a = pow(1.0 - d * 2.0, 1.8);
      gl_FragColor = vec4(mix(vec3(0.55, 1.0, 0.88), vec3(1.0), vF), a * vF * uOp); }`
})));
const tmp = new T.Vector3();

/* ---------- clickable labels ---------- */
const HS = [
  { cat: "brain", at: new T.Vector3(0.7, 1.75, 0.6), en: "Brain", ur: "دماغ" },
  { cat: "spine", at: new T.Vector3(0.2, -2.6, 0.2), en: "Spine", ur: "ریڑھ کی ہڈی" },
  { cat: "nerve", at: nerves[13].getPointAt(0.8).clone(), en: "Nerves", ur: "اعصاب" }
];
let curLang = "";
HS.forEach(h => {
  const b = document.createElement("button");
  b.type = "button"; b.className = "hs"; b.style.opacity = "0";
  b.addEventListener("click", () => {
    const tab = document.querySelector(`#tabs [data-cat="${h.cat}"]`);
    if (tab) tab.click();
    document.getElementById("treatments").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  });
  host.appendChild(b); h.el = b;
});

/* ---------- sizing and framing ---------- */
let W = 1, H = 1;
const target = new T.Vector3(), brainC = new T.Vector3(0, 0.9, 0);
function resize() {
  W = host.clientWidth || 1; H = host.clientHeight || 1;
  renderer.setSize(W, H, false);
  const asp = W / H;
  camera.aspect = asp; uni.uAspect.value = asp;
  const d = Math.min(11.6, 10.8 / asp);
  target.set(asp > 1 ? 0.15 : 0, asp > 1 ? 0.45 : -0.45, 0);
  camera.position.set(target.x, target.y + 2.8, d);
  camera.lookAt(target);
  camera.updateProjectionMatrix();
  uni.uDist.value = camera.position.distanceTo(brainC);
  if (!running) frame(performance.now());
}

/* ---------- interaction (frame-rate independent) ---------- */
const damp = (a, b, lambda, dt) => a + (b - a) * (1 - Math.exp(-lambda * dt));
let px = 0, py = 0, tx = 0, ty = 0, drag = 0, dragV = 0, lastX = null, hoverT = 0;
const toLocal = e => {
  const r = canvas.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = -((e.clientY - r.top) / r.height) * 2 + 1;
  return { x, y, inside: Math.abs(x) <= 1 && Math.abs(y) <= 1 };
};
addEventListener("pointermove", e => {
  if (e.pointerType === "mouse") {
    tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1;
    const l = toLocal(e); uni.uPointer.value.set(l.x, l.y); hoverT = l.inside ? 1 : 0;
  }
  if (lastX !== null) {
    dragV = (e.clientX - lastX) * 0.008; drag += dragV; lastX = e.clientX;
    const l = toLocal(e); uni.uPointer.value.set(l.x, l.y);
  }
}, { passive: true });
canvas.addEventListener("pointerdown", e => { lastX = e.clientX; const l = toLocal(e); uni.uPointer.value.set(l.x, l.y); hoverT = 1; });
const endDrag = e => { lastX = null; if (!e || e.pointerType !== "mouse") hoverT = 0; };
addEventListener("pointerup", endDrag);
addEventListener("pointercancel", endDrag);
document.addEventListener("mouseleave", () => { hoverT = 0; });

/* ---------- loop ---------- */
const T_SKIP = +(new URLSearchParams(location.search).get("t3d") || 0); // testing only: jump the animation ahead
let running = false, visible = true, t0 = performance.now(), intro = reduce ? 1 : 0, prev = 0;
let lastNow = 0, acc = 0, cnt = 0;
function frame(now) {
  const t = (now - t0) / 1000 + T_SKIP;
  const dt = prev ? Math.min(0.05, (now - prev) / 1000) : 1 / 60;
  prev = now;
  uni.uTime.value = t;
  if (intro < 1) { intro = Math.min(1, Math.max(0, (t - 0.1) / 3.2)); uni.uIntro.value = intro; }
  const settle = Math.max(0, Math.min(1, (intro - 0.6) / 0.4));

  // MRI sweep from the top of the brain down the neck
  const cyc = reduce ? 0.35 : (t * 0.15) % 1;
  const sy = 2.05 - cyc * 5.2;
  uni.uScan.value = sy;
  const rr = sy > 0.3 ? 2.05 * Math.sqrt(Math.max(0.08, 1 - Math.pow((sy - 0.62) / 1.45, 2))) : (sy > -0.9 ? 1.25 : 0.62);
  const rop = settle * Math.sin(Math.PI * Math.min(1, cyc * 1.15));
  ring.position.set(sy > -0.2 ? 0 : -0.1, sy, 0); ringGlow.position.copy(ring.position);
  ring.scale.setScalar(rr); ringGlow.scale.setScalar(rr);
  ring.material.opacity = 0.42 * rop; ringGlow.material.opacity = 0.05 * rop;
  web.material.opacity = 0.11 * settle * (0.75 + 0.25 * Math.sin(t * 1.3));
  pUni.uOp.value = settle;
  uni.uHover.value = damp(uni.uHover.value, hoverT, 6, dt);

  // nerve signals with trails
  for (let i = 0; i < PULSES; i++) {
    const p = pulse[i];
    for (let j = 0; j < TRAIL; j++) {
      let u = (p.off + t * p.speed - j * 0.011) % 1; if (u < 0) u += 1;
      paths[p.path].getPointAt(u, tmp);
      const o = (i * TRAIL + j) * 3; pPos[o] = tmp.x; pPos[o + 1] = tmp.y; pPos[o + 2] = tmp.z;
    }
  }
  pGeo.attributes.position.needsUpdate = true;

  // motion: sway + mouse + finger drag with inertia + page scroll
  px = damp(px, tx, 2.6, dt); py = damp(py, ty, 2.6, dt);
  if (lastX === null) { dragV *= Math.exp(-3.2 * dt); drag += dragV * dt * 60; }
  const sc = Math.min(1, Math.max(0, scrollY / (H * 1.2)));
  axis.rotation.y = -0.28 + (reduce ? 0 : Math.sin(t * 0.18) * 0.38) + px * 0.45 + drag + sc * 1.0;
  axis.rotation.x = py * 0.18 + sc * 0.25;
  axis.position.y = sc * 0.8;
  renderer.render(scene, camera);

  // labels follow their 3D points
  const lg = document.documentElement.lang === "ur" ? "ur" : "en";
  HS.forEach(h => {
    if (lg !== curLang) h.el.textContent = h[lg];
    tmp.copy(h.at).applyMatrix4(axis.matrixWorld).project(camera);
    const x = (tmp.x * 0.5 + 0.5) * W, y = (-tmp.y * 0.5 + 0.5) * H;
    const inside = x > 40 && x < W - 40 && y > 16 && y < H - 16;
    h.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-12px, -50%)`;
    h.el.style.opacity = inside ? String(settle) : "0";
    h.el.style.pointerEvents = inside && settle > 0.5 ? "auto" : "none";
  });
  curLang = lg;

  // adaptive quality: drop the glow pass, then resolution, then the neural web if a device struggles
  if (running && lastNow && t > 3.6) {
    acc += now - lastNow; cnt++;
    if (cnt >= 90) {
      const avg = acc / cnt; acc = 0; cnt = 0;
      if (avg > 22 && halo.visible) halo.visible = false;
      else if (avg > 26 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); uni.uPR.value = 1; renderer.setSize(W, H, false); }
      else if (avg > 32 && web.visible) web.visible = false;
    }
  }
  lastNow = now;
}
function play() {
  const should = visible && !document.hidden && !reduce;
  if (should && !running) { running = true; prev = 0; lastNow = 0; renderer.setAnimationLoop(frame); }
  if (!should && running) { running = false; renderer.setAnimationLoop(null); }
}
new IntersectionObserver(es => { visible = es[0].isIntersecting; play(); }).observe(host);
document.addEventListener("visibilitychange", play);
const ro = new ResizeObserver(resize);
ro.observe(host);
resize();
play();
})();
