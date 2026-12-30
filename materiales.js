// Pintura, vidrio, plastico, hule, metal... y el estudio de luces que se refleja en la carroceria.
import * as THREE from 'three';
import { pielN, perforadoN, bordadoN, granoN, huleN, alfombraN, colerN, fundidoN } from './relieves.js';
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
function ruidoNormal(n, fuerza, esc, semilla = 1) {
  let s = semilla * 9301 + 49297; const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const H = new Float32Array(n * n); for (let i = 0; i < n * n; i++) H[i] = az();
  const c = lienzo(n, n, (g) => { const d = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, a = H[y * n + (x + 1) % n] - H[i], b = H[((y + 1) % n) * n + x] - H[i]; d.data.set([128 + a * 127 * fuerza, 128 + b * 127 * fuerza, 255, 255], i * 4); } g.putImageData(d, 0, 0); });
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(esc, esc); t.anisotropy = 4; return t;
}
export function camuflaje(a, b, c) {
  const t = new THREE.CanvasTexture(lienzo(256, 256, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); let s = 77; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? b : c; const x = r() * 256, y = r() * 256, w = 14 + r() * 30; for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) { g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx + w, y + dy); g.lineTo(x + dx + w * 1.4, y + dy + w * .5); g.lineTo(x + dx + w * .8, y + dy + w * .9); g.lineTo(x + dx + w * .2, y + dy + w * .6); g.fill(); } } }));
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function crearMateriales() {
  const P = (o) => new THREE.MeshPhysicalMaterial({ vertexColors: true, ...o }), S = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  const hojuela = colerN(), grano = granoN(), piel = pielN(), v2 = (x) => new THREE.Vector2(x, x);
  const pintura = () => P({ color: 0xffffff, metalness: .0, roughness: .42, clearcoat: 1, clearcoatRoughness: .035, normalMap: hojuela, normalScale: new THREE.Vector2(.0, .0) });
  const negroB = P({ color: 0x060708, roughness: .22, clearcoat: 1, clearcoatRoughness: .05 }), negroM = S({ color: 0x15171a, roughness: .72, normalMap: grano, normalScale: new THREE.Vector2(.35, .35) });
  const vid = (c, o, r = .02) => new THREE.MeshPhysicalMaterial({ color: c, transparent: true, opacity: o, roughness: r, metalness: 0, clearcoat: 1, clearcoatRoughness: .0, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.4 });
  const em = (c, k, base = 0xffffff) => new THREE.MeshStandardMaterial({ color: base, emissive: c, emissiveIntensity: k, roughness: .3 });
  const m = {
    paint: pintura(), roof: null, pillar: null, frame: negroB, blackGloss: negroB, blackMatte: negroM, flare: negroM, void: new THREE.MeshBasicMaterial({ color: 0x020203 }), voidpaint: null,
    lamphouse: P({ color: 0x0b0d10, metalness: .5, roughness: .35 }), lens: vid(0xdfe9f2, .10), drl: em(0xffffff, 1), proj: new THREE.MeshPhysicalMaterial({ color: 0x20262c, emissive: 0xeaf3ff, emissiveIntensity: 0, roughness: .02, metalness: .2, clearcoat: 1 }), chrome: S({ color: 0xc6cbd0, metalness: 1, roughness: .16 }),
    silver: S({ color: 0xb9bec4, metalness: .85, roughness: .32 }), alu: S({ color: 0xa8adb2, metalness: .85, roughness: .42 }), red: P({ color: 0xb00d12, roughness: .35, clearcoat: .6 }), amber: em(0xff8a1a, 1, 0x331400), lightbar: em(0xf2f7ff, 1, 0xdddddd), fog: em(0xf4f8ff, 1, 0xdddddd),
    tailhouse: P({ color: 0x120203, roughness: .4 }), tailLens: vid(0x8c0508, .52, .05), tailLED: em(0xff1410, 1, 0x3a0204), bed: S({ color: 0x101214, roughness: .9, normalMap: grano, normalScale: new THREE.Vector2(.6, .6) }), handle: null, mirror: null,
    mirrorGlass: S({ color: 0x9aa4ad, metalness: 1, roughness: .03 }), glassFront: vid(0x1c2a2c, .26), glassDark: vid(0x050708, .80), glassRoof: vid(0x040506, .93), frit: P({ color: 0x050607, roughness: .15, clearcoat: 1 }), plate: S({ color: 0x23262a, roughness: .6 }), antenna: null,
    liner: S({ color: 0x0a0b0c, roughness: .95, side: THREE.DoubleSide }), rubber: S({ color: 0x17181a, roughness: .92 }), tire: S({ color: 0x1a1b1d, roughness: .88, normalMap: huleN(), normalScale: v2(.8) }), letra: S({ color: 0x1f2022, roughness: .8 }), aro: P({ color: 0xb9bec3, metalness: .95, roughness: .24, clearcoat: .6 }),
    rim: P({ color: 0x0c0d0f, metalness: .35, roughness: .36, clearcoat: .5, clearcoatRoughness: .25 }), steel: S({ color: 0x74797e, metalness: .9, roughness: .38 }), cast: S({ color: 0x8b9095, metalness: .72, roughness: .55, normalMap: fundidoN(), normalScale: v2(.7) }), frameSteel: P({ color: 0x0d0e10, roughness: .5, metalness: .3, clearcoat: .3 }), orange: P({ color: 0xff5a00, roughness: .45, clearcoat: .4 }), hose: S({ color: 0x0c0d0e, roughness: .75 }), copper: S({ color: 0xb8713c, metalness: .95, roughness: .35 }), bronze: S({ color: 0x8a6a3e, metalness: .9, roughness: .4 }), plastic: P({ color: 0x111316, roughness: .48, clearcoat: .25, clearcoatRoughness: .4, normalMap: grano, normalScale: new THREE.Vector2(.15, .15) }), blue: P({ color: 0x1d4fa3, roughness: .4 }), yellow: P({ color: 0xe0a800, roughness: .4 }), fluid: P({ color: 0xd9dfe2, roughness: .25, transparent: true, opacity: .75 }), hot: S({ color: 0x6d5a4c, metalness: .85, roughness: .5 }),
    seat: P({ color: 0x15161a, roughness: .50, normalMap: piel, normalScale: v2(.75), sheen: .35, sheenRoughness: .55, sheenColor: new THREE.Color(.5, .5, .55) }), seatIn: P({ color: 0xffffff, roughness: .62, normalMap: perforadoN(), normalScale: v2(1.0), sheen: .25, sheenRoughness: .6 }), dash: S({ color: 0x15171a, roughness: .64, normalMap: piel, normalScale: v2(.6) }), dashAccent: P({ color: 0x33373c, roughness: .52, normalMap: piel, normalScale: v2(.7), sheen: .2 }), carpet: S({ color: 0x0f1011, roughness: 1, normalMap: alfombraN(), normalScale: v2(.9) }), tapete: S({ color: 0x17181a, roughness: 1, normalMap: alfombraN(), normalScale: v2(1.3) }), headliner: S({ color: 0x3a3d40, roughness: 1, normalMap: alfombraN(), normalScale: v2(.35) }),
    stitch: P({ color: 0xd8161c, roughness: .5, sheen: .5, sheenRoughness: .3, sheenColor: new THREE.Color(1, .4, .35) }), bordado: P({ color: 0xd8161c, roughness: .46, normalMap: bordadoN(), normalScale: v2(1.5), sheen: .7, sheenRoughness: .28, sheenColor: new THREE.Color(1, .5, .42) }), screen: new THREE.MeshBasicMaterial({ color: 0x050608 }),
    gente: S({ color: 0xffffff, roughness: .85 }), _falta: S({ color: 0xff00ff })
  };
  m.voidpaint = m.paint; m.handle = negroB; m.antenna = negroB; m.mirror = negroB; m.roof = m.paint; m.pillar = m.paint; m.seatIn.map = camuflaje('#2a2c30', '#3a3d42', '#1b1d20');
  return m;
}
// Lo que se refleja en la carroceria: los mismos arcos de luz del hangar, las cajas de luz y el muro de color.
export function estudio(renderer, { muro = '#84705a', modo = 'color' } = {}) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x030304); const mb = (c, i) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }), noche = modo === 'noche';
  const barra = (a, b, z, w, i) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = new THREE.Mesh(new THREE.BoxGeometry(l, w, w), mb(0xfff8ee, i)); q.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z); q.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); s.add(q); }, P = [[-7.4, -1], [-7.4, 3.7], [0, 6.6], [7.4, 3.7], [7.4, -1]];
  for (let k = -4; k <= 4; k++) for (let i = 0; i < 4; i++) barra(P[i], P[i + 1], k * 3.4 + 1.2, .16, noche ? 7 : 11);
  const pl = (w, h, x, y, z, rx, ry, c, i) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mb(c, i)); q.position.set(x, y, z); q.rotation.set(rx, ry, 0); s.add(q); };
  if (!noche) { pl(1.7, 2.8, -2, 3.7, 1.4, Math.PI / 2, 0, 0xffffff, 8); pl(1.7, 2.8, 2, 3.7, -.4, Math.PI / 2, 0, 0xffffff, 8); pl(1.7, 2, -2, 3.7, -3, Math.PI / 2, 0, 0xffffff, 6); pl(1.7, 1.6, 2, 3.7, 4, Math.PI / 2, 0, 0xffffff, 6); }
  const mc = modo === 'blanco' ? '#e9ecef' : muro, mi = noche ? .04 : modo === 'blanco' ? 1.5 : 1.1; pl(9, 3.8, 0, 1, -6, 0, 0, mc, mi); pl(9, 3.8, 0, 1, 7, 0, 0, mc, mi * .35);
  pl(40, 40, 0, -1.1, 0, Math.PI / 2, 0, 0x0b0c0e, 1); pl(28, 5, -7.6, 1.4, 0, 0, Math.PI / 2, 0x16181b, 1); pl(28, 5, 7.6, 1.4, 0, 0, Math.PI / 2, 0x16181b, 1);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, .010, .1, 100); g.dispose(); s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); return t;
}
