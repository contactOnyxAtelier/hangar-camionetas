// Lee las piezas de cada modelo y las arma en grupos que se pueden mover (puertas, cofre, tapa...).
import * as THREE from 'three';
// La malla viaja como texto (base64) para que tambien llegue por enlace publico.
const B64 = new Uint8Array(128); 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.split('').forEach((c, i) => B64[c.charCodeAt(0)] = i);
// si la señal se traba 9 segundos sin mandar nada, se corta y se vuelve a pedir
export async function traer(url, avance) {
  for (let v = 1; ; v++) { const c = new AbortController(); let n = 0, r; const vigia = () => { clearTimeout(r); r = setTimeout(() => c.abort(), 9000); }; vigia();
    try { const q = await fetch(url, { signal: c.signal, cache: v > 1 ? 'reload' : 'default' }); if (!q.ok) throw new Error('No se pudo bajar ' + url); const trozos = [], lector = q.body.getReader();
      for (;;) { const { done, value } = await lector.read(); if (done) break; vigia(); trozos.push(value); n += value.length; avance?.(value.length); }
      clearTimeout(r); const t = new Uint8Array(n); let o = 0; for (const x of trozos) { t.set(x, o); o += x.length; } return t;
    } catch (e) { clearTimeout(r); avance?.(-n); if (v >= 4) throw e; await new Promise((s) => setTimeout(s, 400 * v)); } }
}
export const traerDatos = async (url) => JSON.parse(new TextDecoder().decode(await traer(url)));
export async function malla(nombre, avance, meta) {
  const t = await traer(`modelos/${nombre}-malla.json`, avance), n = t.length;
  // [{"b":"..."}] : el texto util va entre la tercera y la ultima comilla
  let i = t.indexOf(58) + 2, f = t.lastIndexOf(34); while (t[f - 1] === 61) f--;
  const s = new Uint8Array(Math.floor((f - i) * 3 / 4)); let k = 0;
  for (; i < f; i += 4) { const v = B64[t[i]] << 18 | B64[t[i + 1]] << 12 | (i + 2 < f ? B64[t[i + 2]] << 6 : 0) | (i + 3 < f ? B64[t[i + 3]] : 0); s[k++] = v >> 16; if (k < s.length) s[k++] = v >> 8 & 255; if (k < s.length) s[k++] = v & 255; }
  // se descomprime y se deshacen las diferencias
  const { seg, tam } = await meta, z = new Uint8Array(await new Response(new Blob([s.subarray(0, k)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), sal = new ArrayBuffer(tam), T = { 1: Uint8Array, 2: Uint16Array, 4: Uint32Array }; let e = 0;
  for (const [de, c, kk, B] of seg) { const A = new T[B](sal, de, c * kk); for (let q = 0; q < kk; q++) { let a = 0; for (let j = 0; j < c; j++) { let x = z[e + j]; if (B > 1) { x |= z[e + c + j] << 8; if (B > 2) x |= z[e + 2 * c + j] << 16 | z[e + 3 * c + j] << 24; x = (x >>> 1) ^ -(x & 1); } a += x; A[j * kk + q] = a; } e += c * B; } }
  return sal;
}
export async function bajar(nombre, avance) {
  const meta = traerDatos(`modelos/${nombre}.json`), buf = await malla(nombre, avance, meta);
  return { ...(await meta), buf };
}
function geometria(d, p, espejo) {
  const g = new THREE.BufferGeometry(), nv = p.v;
  const P = new Uint16Array(d.buf, p.p, nv * 4), Q = new Int8Array(d.buf, p.q, nv * 4);
  const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), col = new Uint8Array(nv * 4), uv = new Float32Array(nv * 2), s = espejo ? -1 : 1;
  for (let i = 0; i < nv; i++) {
    const x = (p.lo[0] + P[i * 4] / 65535 * p.sc[0]) * s, y = p.lo[1] + P[i * 4 + 1] / 65535 * p.sc[1], z = p.lo[2] + P[i * 4 + 2] / 65535 * p.sc[2];
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    const nx = Q[i * 4] * s, ny = Q[i * 4 + 1], nz = Q[i * 4 + 2]; nor[i * 4] = nx; nor[i * 4 + 1] = ny; nor[i * 4 + 2] = nz;
    const a = Math.max(0, Q[i * 4 + 3]) * 2; col[i * 4] = col[i * 4 + 1] = col[i * 4 + 2] = a; col[i * 4 + 3] = 255;
    const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
    if (ay >= ax && ay >= az) { uv[i * 2] = x; uv[i * 2 + 1] = z; } else if (ax >= az) { uv[i * 2] = z; uv[i * 2 + 1] = y; } else { uv[i * 2] = x; uv[i * 2 + 1] = y; }
  }
  const src = p.b ? new Uint32Array(d.buf, p.f, p.i) : new Uint16Array(d.buf, p.f, p.i); let idx = src;
  if (espejo) { idx = src.slice(); for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 2]; idx[i + 2] = t; } }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
  g.setAttribute('color', new THREE.BufferAttribute(col, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}
export function unir(gs) {
  if (gs.length === 1) return gs[0];
  const out = new THREE.BufferGeometry(); let nv = 0, ni = 0; for (const g of gs) { nv += g.attributes.position.count; ni += g.index.count; }
  for (const k of ['position', 'normal', 'color', 'uv', 'rp']) { if (!gs[0].attributes[k]) continue; const a = gs[0].attributes[k], A = new a.array.constructor(nv * a.itemSize); let o = 0; for (const g of gs) { A.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(A, a.itemSize, a.normalized)); }
  const I = new Uint32Array(ni); let o = 0, b = 0; for (const g of gs) { const a = g.index.array; for (let i = 0; i < a.length; i++) I[o + i] = a[i] + b; o += a.length; b += g.attributes.position.count; }
  out.setIndex(new THREE.BufferAttribute(I, 1)); return out;
}
const LADO = ['doorF', 'doorR'];
export function armar(d, mats) {
  const raiz = new THREE.Group(), nodos = {}, juntos = new Map(), m = d.meta;
  const nodo = (n) => { if (nodos[n]) return nodos[n]; const g = nodos[n] = new THREE.Group(); g.name = n; const h = m.hinge?.[n.replace(/[LR]$/, '')] || m.hinge?.[n]; if (h) { const s = n.endsWith('Der') ? -1 : 1; g.position.set(h[0] * s, h[1], h[2]); } raiz.add(g); return g; };
  for (const p of d.parts) {
    const met = (n, esp) => { const k = n + '|' + p.m; if (!juntos.has(k)) juntos.set(k, []); juntos.get(k).push(geometria(d, p, esp)); };
    if (p.n === 'wheel') { met('wheel', false); continue; }
    if (LADO.includes(p.n)) { met(p.n, false); if (p.mi) met(p.n + 'Der', true); }
    else { const n = p.n === 'bodyL' ? 'body' : p.n; met(n, false); if (p.mi) met(n, true); }
  }
  for (const [k, gs] of juntos) {
    const [n, mt] = k.split('|'), g = unir(gs), base = n.replace(/Der$/, ''), h = m.hinge?.[base]; let par;
    if (h) { if (!nodos[n]) { const q = nodos[n] = new THREE.Group(); q.name = n; q.position.set(n.endsWith('Der') ? -h[0] : h[0], h[1], h[2]); raiz.add(q); } par = nodos[n]; g.translate(-par.position.x, -par.position.y, -par.position.z); } else par = nodo(n);
    const mesh = new THREE.Mesh(g, mats[mt] || mats._falta); mesh.name = mt; mesh.userData.mat = mt; mesh.castShadow = !/glass|lens|frit/i.test(mt); mesh.receiveShadow = true; par.add(mesh);
  }
  if (nodos.wheel) { const w = nodos.wheel; raiz.remove(w); nodos.ruedas = []; for (const [i, q] of m.wheel.entries()) for (const s of [1, -1]) { const c = new THREE.Group(), r = w.clone(); if (s < 0) r.rotation.y = Math.PI; c.add(r); c.position.set(q[0] * s, q[1], q[2]); c.userData = { lado: s, del: i === 0, giro: r }; raiz.add(c); nodos.ruedas.push(c); } }
  raiz.userData = { nodos, meta: m }; return raiz;
}
