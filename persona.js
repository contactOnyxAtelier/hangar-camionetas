// Neto: cuerpo con huesos, ciclo de paso calculado y gestos (voltea, toma del termo, saluda, maneja).
import * as THREE from 'three';
import { malla, traerDatos } from './carga.js';
import { tejido, bordadoN, mezclillaN } from './relieves.js';
export async function crearPersona(avance) {
  const d = await traerDatos('modelos/hombre.json'), b = await malla('hombre', avance, d), g = new THREE.BufferGeometry(), n = d.v;
  const Q = new Uint16Array(b, d.p, n * 4), P = new Float32Array(n * 3), N8 = new Int8Array(b, d.n, n * 4), uv = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) P[i * 3 + k] = d.lo[k] + Q[i * 4 + k] / 65535 * d.sc[k]; const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; uv[i * 2] = Math.abs(N8[i * 4]) > Math.abs(N8[i * 4 + 2]) ? z : x; uv[i * 2 + 1] = y; }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N8, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const cs = new Uint8Array(b, d.c, n * 4), c = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) c[i * 3 + k] = (cs[i * 4 + k] / 255) ** 2; g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(b, d.j, n * 4), 4)); const w = new Float32Array(n * 4), ws = new Uint8Array(b, d.w, n * 4); for (let i = 0; i < n * 4; i++) w[i] = ws[i] / 255; g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); g.setIndex(new THREE.BufferAttribute(d.b ? new Uint32Array(b, d.f, d.i) : new Uint16Array(b, d.f, d.i), 1));
  const H = {}, hs = d.huesos.map((h) => { const o = new THREE.Bone(); o.name = h.n; H[h.n] = o; o.userData.p = h.p; return o; });
  d.huesos.forEach((h) => { const o = H[h.n]; if (h.padre) { const q = H[h.padre].userData.p; o.position.set(h.p[0] - q[0], h.p[1] - q[1], h.p[2] - q[2]); H[h.padre].add(o); } else o.position.set(...h.p); });
  const M = (o) => new THREE.MeshPhysicalMaterial({ vertexColors: true, ...o }), v2 = (x) => new THREE.Vector2(x, x);
  const mats = { tela: M({ color: 0x5c5e63, roughness: .90, normalMap: tejido(), normalScale: v2(.5), sheen: .12, sheenRoughness: .55, sheenColor: new THREE.Color(.30, .32, .36) }), mezclilla: M({ roughness: .88, normalMap: mezclillaN(), normalScale: v2(.55) }), piel: M({ roughness: .50, sheen: .22, sheenRoughness: .5, sheenColor: new THREE.Color(.8, .32, .2) }), pelo: M({ roughness: .42, sheen: .5, sheenRoughness: .35, sheenColor: new THREE.Color(.20, .15, .12) }), bota: M({ roughness: .62 }), suela: M({ roughness: .8 }), bordado: M({ roughness: .55, normalMap: bordadoN(), normalScale: v2(1), sheen: .5, sheenRoughness: .3 }), metal: M({ roughness: .22, metalness: 1 }), negro: M({ roughness: .42, clearcoat: .5, clearcoatRoughness: .35 }), ojo: M({ roughness: .06, clearcoat: 1 }) };
  const lista = []; for (const [i, a, k] of d.grupos) { g.addGroup(a, k, lista.length); lista.push(mats[d.mats[i]]); }
  const m = new THREE.SkinnedMesh(g, lista); m.add(H.pelvis); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(hs)); m.castShadow = true; m.frustumCulled = false; m.normalizeSkinWeights();
  const y0 = H.pelvis.position.y, raiz = new THREE.Group(); raiz.add(m); let fase = 0, mezcla = 0, gesto = null, tg = 0, rel = 6; const peso = { toma: 0, saluda: 0, maneja: 0 }, mir = { x: 0, y: 0, mx: 0, my: 0 };
  const asiento = new THREE.Vector3(), sv = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, le = (o, x, y, z, k) => { o.rotation.x += (x - o.rotation.x) * k; o.rotation.y += (y - o.rotation.y) * k; o.rotation.z += (z - o.rotation.z) * k; };
  const api = { raiz, m, H, volante: 0, get fase() { return fase; }, get ocupado() { return !!gesto; }, equipo(x) { for (const k of ['negro', 'metal', 'bordado']) mats[k].visible = x; }, hacer(q) { if (!gesto) { gesto = q; tg = 0; } }, mirar(yaw, pitch = 0) { mir.mx = yaw; mir.my = pitch; }, libre: true,
    paso(dt, vel, t) { // vel en m/s
      const ob = Math.min(1, vel / 1.2); mezcla += (ob - mezcla) * (1 - Math.exp(-dt * 6)); fase += dt * vel / 1.48 * Math.PI * 2; const k = mezcla, q = 1 - k, r = Math.sin(t * 1.5), pes = Math.sin(t * .42) * q;
      for (const [s, f, sg] of [['L', 0, 1], ['R', Math.PI, -1]]) { // adelante = +z; giro -x levanta la pierna al frente
        const p = fase + f, sn = Math.sin(p), balanceo = Math.max(0, Math.sin(p + 1.15));
        H['muslo' + s].rotation.set(-(sn * .44 + .07) * k - .02 * q + pes * sg * -.02, 0, (sg * .035 + pes * .022) * q); H['pierna' + s].rotation.x = (.09 + .98 * balanceo ** 2 * (Math.cos(p) > -.55 ? 1 : .35)) * k + (.03 + Math.max(0, pes * sg) * .14) * q; H['pie' + s].rotation.set((-.22 * Math.max(0, Math.sin(p - .15)) + .30 * Math.max(0, -Math.sin(p + .2)) * (Math.cos(p) > 0 ? 1 : .3)) * k - Math.max(0, pes * sg) * .10 * q, sg * .16 * q, -(sg * .035 + pes * .022) * q);
        const lleva = s === 'R' ? 1 : 0; H['brazo' + s].rotation.set((sn * (lleva ? .22 : .42) + .04) * k + (.04 + r * .008) * q, 0, -sg * -(.03 * k + .07 * q)); H['ante' + s].rotation.set(-(.26 + .24 * Math.max(0, -sn)) * k - .20 * q - lleva * (.95 + .10 * k), lleva * 0, 0); H['mano' + s].rotation.set(lleva * -.42, 0, 0);
      }
      H.pelvis.position.set(Math.cos(fase) * .018 * k + pes * .016, y0 - (.018 - .024 * Math.abs(Math.cos(fase))) * k - .012 * k + r * .002 * q, 0); H.pelvis.rotation.set(0, Math.sin(fase) * .09 * k, Math.cos(fase) * .028 * k - pes * .022); H.torso.rotation.set(.045 * k + r * .007 * q, -Math.sin(fase) * .07 * k, pes * .014); H.pecho.rotation.set(r * .008 * q, -Math.sin(fase) * .10 * k + mir.x * .22 * q, pes * .014);
      mir.x += (mir.mx - mir.x) * (1 - Math.exp(-dt * 3.2)); mir.y += (mir.my - mir.y) * (1 - Math.exp(-dt * 3.2)); H.cabeza.rotation.set(-.02 * k - .02 * q + mir.y + r * .006, Math.sin(fase) * .06 * k + mir.x * .8 + Math.sin(t * .31) * .05, mir.x * -.06);
      // gestos encima de la postura
      if (api.libre && !gesto && k < .1 && !peso.maneja) { rel -= dt; if (rel < 0) { rel = 9 + Math.random() * 6; api.hacer('toma'); } }
      if (gesto) { tg += dt; const D = gesto === 'toma' ? 3.4 : 2.3; peso[gesto] = sv(0, .75, tg) * (1 - sv(D - .8, D, tg)); if (tg > D) { peso[gesto] = 0; gesto = null; } }
      if (peso.toma > .001) { const in_ = sv(.7, 1.25, tg) * (1 - sv(2.1, 2.6, tg)), a = peso.toma, k2 = a * (.90 + .10 * in_); le(H.brazoR, -1.03, -.257, -.47, k2); le(H.anteR, -1.979, -.088, -.206, k2); le(H.manoR, .22, -.392, -.234, k2); le(H.cabeza, -.06 - .14 * in_, 0, 0, a); }
      if (peso.saluda > .001) { const a = peso.saluda; le(H.brazoL, -.55, 0, 1.15, a); le(H.anteL, -1.55, -.5, .15 + Math.sin(tg * 11) * .22, a); le(H.manoL, .15, 1.2, Math.sin(tg * 11 - .5) * .2, a); }
      if (api.sentado) { const vo = api.volante, w = +api.sentado, po = (o, x, y, z) => le(o, x, y, z, w); H.pelvis.position.lerp(asiento.set(0, y0, 0), w); po(H.pelvis, -.30, 0, 0); po(H.torso, .06, 0, 0); po(H.pecho, .10, vo * .06, 0); for (const [s, sg] of [['L', 1], ['R', -1]]) { po(H['muslo' + s], -1.12, sg * -.10, sg * .06); po(H['pierna' + s], 1.02, 0, 0); po(H['pie' + s], .12, 0, 0); po(H['brazo' + s], -.92 + sg * vo * .16, 0, sg * -.12); po(H['ante' + s], -.62 - sg * vo * .10, 0, 0); po(H['mano' + s], -.1, 0, 0); } po(H.cabeza, .12 + mir.y, mir.x + vo * .22, 0); }
    } };
  return api;
}
