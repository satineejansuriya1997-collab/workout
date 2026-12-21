// หุ่น 3D: one canvas, moved between screens. Draws only when something changes.
// Body, skins, eyes and hair come from MakeHuman's own assets, released as CC0.
import * as T from './three.module.min.js';
const un = (s, A) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new A(u.buffer); };
const fl = (a, s) => { const f = new Float32Array(a.length); for (let i = 0; i < a.length; i++) f[i] = a[i] / s; return f; };
export async function makeBody() {
  const canvas = document.createElement('canvas'); canvas.className = 'body3d'; canvas.setAttribute('role', 'img');
  const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true }); r.setPixelRatio(Math.min(2.5, devicePixelRatio || 1)); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(18, 1, .1, 20);
  sc.add(new T.HemisphereLight(0xf4efff, 0x8a6a78, 1.5));
  const key = new T.DirectionalLight(0xfff0e2, 3.3); key.position.set(-1.9, 3, 2.1); key.target.position.set(0, .95, 0); sc.add(key, key.target);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 4; key.shadow.bias = -.0004; key.shadow.normalBias = .007; Object.assign(key.shadow.camera, { left: -.95, right: .95, top: 1.1, bottom: -1.1, near: .5, far: 7 });
  const fill = new T.DirectionalLight(0xd9cdff, .7); fill.position.set(2.2, 1.2, 2); sc.add(fill);
  const rim = new T.DirectionalLight(0xe6d8ff, 2.6); rim.position.set(1.8, 2, -2.4); sc.add(rim);
  const uG = { value: 0 }, L = new T.TextureLoader(), cache = {};
  const tex = f => new Promise((ok, no) => L.load(f, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; ok(t); }, undefined, no));
  const VS = 'uniform float uG;attribute vec3 aTo,aToN;attribute float aCut;varying float vCut;\n';
  const hook = (paint, wet) => s => {
    s.uniforms.uG = uG;
    s.vertexShader = VS + (paint ? 'attribute vec4 aPaint;varying vec4 vP;varying vec3 vR;\n' : '') + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(mix(normal,aToN,uG));').replace('#include <begin_vertex>', `vec3 transformed=position+aTo*uG;vCut=aCut;${paint ? 'vP=aPaint;vR=position;' : ''}`);
    s.fragmentShader = `varying float vCut;${paint ? `varying vec4 vP;varying vec3 vR;
      float hs(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
      float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}` : ''}\n` + s.fragmentShader.replace('void main() {', 'void main() { if(vCut<0.)discard;');
    if (paint) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      ${wet ? `float lg=smoothstep(.98,.74,vR.y)*.8,l0=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.38,.89,.62)*mix(l0,.54,.5),lg);float mot=ns(vR*46.)*.6+ns(vR*140.)*.4;diffuseColor.rgb*=.93+.13*mot;` : `diffuseColor.rgb*=.86+.28*ns(vR*vec3(900.,420.,900.));`}
      float lum=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,vP.rgb*(${wet ? '.42+lum*1.05' : '.8'}),vP.a*${wet ? '.80' : '.42'});`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      ${wet ? 'roughnessFactor*=.82+.36*ns(vR*210.);' : ''}`)
      .replace('#include <normal_fragment_maps>', wet ? `#include <normal_fragment_maps>
      {float q=620.;vec3 e=vec3(.35,0,0);float n0=ns(vR*q);normal=normalize(normal+.055*vec3(ns(vR*q+e.xyy)-n0,ns(vR*q+e.yxy)-n0,0.));}` : '#include <normal_fragment_maps>');
  };
  const mk = (o, ...h) => { const m = new T.MeshPhysicalMaterial({ metalness: 0, ...o }); m.onBeforeCompile = hook(...h); m.customProgramCacheKey = () => h.join() + (o.alphaTest || 0); return m; };
  const dep = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); dep.onBeforeCompile = hook(false);
  const c = new T.Color(); let cur = null, paint = {}, goal = 0, yaw = 0, crop = 'full', raf = 0, mix = 1, want = 0; const S = { yaw: 0, goal: 0 };
  async function load(sex) {
    if (cache[sex]) return cache[sex];
    const [d, skin, hair, eye, brow, lash] = await Promise.all([fetch(`body-${sex}.json`).then(x => x.json()), tex(`skin-${sex}.jpg`), tex(`hair-${sex}.png`), tex('eye.png'), tex(`brow-${sex}.png`), tex('lash.png')]), n = d.n;
    const geo = new T.BufferGeometry(), at = (k, a, s) => geo.setAttribute(k, new T.BufferAttribute(a, s));
    at('position', fl(un(d.pos, Int16Array), d.scale), 3); at('normal', fl(un(d.nor, Int16Array), 32000), 3); at('uv', fl(un(d.uv, Uint16Array), 65535), 2); at('aCut', fl(un(d.cut, Int8Array), 127), 1);
    at('aTo', new Float32Array(n * 3), 3); at('aToN', geo.attributes.normal.array.slice(), 3); at('aPaint', new Float32Array(n * 4), 4); geo.setIndex(new T.BufferAttribute(un(d.idx, Uint16Array), 1));
    // hair colour on the scalp hides gaps between strands
    const sp = un(d.scalp, Uint8Array), vc = new Float32Array(n * 3).fill(1), hc = [.035, .024, .022]; for (let i = 0; i < n; i++) if (sp[i]) for (let j = 0; j < 3; j++) vc[i * 3 + j] = 1 + (hc[j] - 1) * sp[i] / 255;
    const cv = un(d.cav, Int8Array); for (let i = 0; i < n; i++) if (cv[i] && !sp[i]) { const q = cv[i] / 127; for (let j = 0; j < 3; j++) vc[i * 3 + j] = q > 0 ? 1 - q * [.24, .34, .38][j] : 1 - q * .07; } at('color', vc, 3);
    for (const [a, b, m] of d.groups) geo.addGroup(a, b, m);
    const card = { side: T.DoubleSide, transparent: true }, mats = [
      mk({ map: skin, vertexColors: true, roughness: .54, sheen: .5, sheenRoughness: .45, sheenColor: new T.Color('#b0584a'), specularIntensity: .75 }, true, true),
      mk({ color: sex === 'f' ? '#2b2539' : '#26232f', roughness: .74, sheen: .6, sheenRoughness: .4, sheenColor: new T.Color('#7d6bb8') }, true, false),
      mk({ map: hair, color: sex === 'f' ? '#5b4a48' : '#6a5a58', roughness: .46, alphaTest: .42, side: T.DoubleSide, alphaToCoverage: true, specularIntensity: .6 }, false),
      mk({ map: eye, roughness: .12, clearcoat: 1, clearcoatRoughness: .05, alphaTest: .05, transparent: true }, false),
      mk({ map: brow, color: '#3a2c2a', roughness: .8, alphaTest: .04, depthWrite: false, ...card }, false), mk({ map: lash, color: '#201818', roughness: .8, alphaTest: .04, depthWrite: false, ...card }, false)];
    const mesh = new T.Mesh(geo, mats), g = new T.Group(); mesh.castShadow = mesh.receiveShadow = true; mesh.customDepthMaterial = dep; mesh.frustumCulled = false; g.add(mesh);
    return cache[sex] = { sex, d, g, geo, n, mid: un(d.mid, Uint8Array), w: un(d.w, Uint8Array), shapes: {}, shape: '', from: new Float32Array(n * 4), to: new Float32Array(n * 4) };
  }
  function shape(b, k) {
    if (b.shape === k) return; const g = b.d.goals[k] || b.d.goals.v, s = b.shapes[k] ||= { d: fl(un(g.d, Int8Array), 127 / g.s), n: fl(un(g.n, Int8Array), 127) };
    b.geo.attributes.aTo.array.set(s.d); b.geo.attributes.aToN.array.set(s.n); b.geo.attributes.aTo.needsUpdate = b.geo.attributes.aToN.needsUpdate = true; b.shape = k;
  }
  function target(b) { for (let i = 0; i < b.n; i++) { const p = paint[b.d.m[b.mid[i]]]; if (p) { c.set(p[0]); b.to[i * 4] = c.r; b.to[i * 4 + 1] = c.g; b.to[i * 4 + 2] = c.b; b.to[i * 4 + 3] = p[1] * b.w[i] / 255; } else b.to[i * 4 + 3] = 0; } }
  function frame() {
    const h = canvas.parentElement; if (!h || !cur) return; const W = h.clientWidth, H = h.clientHeight; if (!W || !H) return;
    if (canvas._w !== W || canvas._h !== H) { r.setSize(W, H, false); canvas._w = W; canvas._h = H; }
    const [cy, span, wide] = crop === 'top' ? [1.245, .98, .78] : crop === 'bust' ? [1.28, .92, .62] : [.848, 1.80, .72], tan = Math.tan(9 * Math.PI / 180);
    cam.aspect = W / H; const dist = Math.max(span / 2 / tan, wide / 2 / tan / cam.aspect);
    cam.position.set(0, cy + dist * .02, dist); cam.lookAt(0, cy, 0); cam.updateProjectionMatrix(); cur.g.rotation.y = S.yaw; uG.value = S.goal; r.render(sc, cam);
  }
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  function tick() {
    raf = 0; if (!cur) return; let more = false; const e = still.matches ? 1 : .14;
    const dy = yaw - S.yaw; if (Math.abs(dy) > .002) { S.yaw += dy * e; more = true; } else S.yaw = yaw;
    const dg = goal - S.goal; if (Math.abs(dg) > .002) { S.goal += dg * Math.min(1, e * 1.6); more = true; } else S.goal = goal;
    if (mix < 1) { mix = still.matches ? 1 : Math.min(1, mix + .04); const k = 1 - (1 - mix) ** 3, a = cur.geo.attributes.aPaint, { from, to } = cur; for (let i = 0; i < a.array.length; i++) a.array[i] = from[i] + (to[i] - from[i]) * k; a.needsUpdate = true; more = more || mix < 1; }
    frame(); if (more) go();
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const repaint = () => { if (!cur) return; cur.from.set(cur.geo.attributes.aPaint.array); target(cur); mix = 0; go(); };
  let px = 0, down = false; canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', e => { down = true; px = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!down) return; yaw += (e.clientX - px) * .012; px = e.clientX; go(); });
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { down = false; });
  const ro = new ResizeObserver(() => frame());
  return {
    canvas,
    async mount(host, o = {}) {
      if (canvas.parentElement !== host) { host.prepend(canvas); ro.disconnect(); ro.observe(host); }
      crop = o.crop || 'full'; canvas.setAttribute('aria-label', o.label || 'หุ่น 3 มิติแสดงกล้ามเนื้อ'); if (o.yaw != null) yaw = o.yaw; if (o.goal != null) goal = o.goal; if (o.paint) paint = o.paint; canvas._w = 0;
      const id = ++want, sex = o.sex || 'f'; if (!cache[sex]) { host.classList.add('wait'); if (cur && cur.sex !== sex) canvas.style.opacity = 0; }
      let b; try { b = await load(sex); } finally { host.classList.remove('wait'); } if (id !== want) return; canvas.style.opacity = 1;
      if (cur !== b) { if (cur) sc.remove(cur.g); cur = b; sc.add(b.g); S.goal = goal; } shape(b, o.shape || 'v'); repaint();
    },
    paint(p) { paint = p; repaint(); },
    yaw(v) { const t = Math.PI * 2; yaw = v + Math.round((S.yaw - v) / t) * t; go(); },
    goal(v) { goal = v; go(); },
  };
}
