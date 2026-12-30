// Relieves fabricados aqui: piel, perforado, acolchado, puntada satinada, tela termica, mezclilla, hule y plastico.
import * as THREE from 'three';
const TAU = Math.PI * 2, guardados = {};
export const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
// h(u,v) en 0..1 -> mapa de normales que se repite; metros = tamano real del mosaico
export function relieve(nombre, n, metros, fuerza, h) {
  if (guardados[nombre]) return guardados[nombre]; const H = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) H[y * n + x] = h((x + .5) / n, (y + .5) / n);
  const c = lienzo(n, n, (g) => { const d = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const l = H[y * n + (x + n - 1) % n], r = H[y * n + (x + 1) % n], a = H[((y + n - 1) % n) * n + x], b = H[((y + 1) % n) * n + x]; let nx = (l - r) * fuerza, ny = (b - a) * fuerza; const q = 1 / Math.hypot(nx, ny, 1); d.data.set([128 + nx * q * 127, 128 + ny * q * 127, 128 + q * 127, 255], (y * n + x) * 4); } g.putImageData(d, 0, 0); });
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / metros, 1 / metros); t.anisotropy = 8; return guardados[nombre] = t;
}
function celdas(k, sem) { let s = sem * 7919 + 13; const az = () => (s = (s * 16807) % 2147483647) / 2147483647, P = Array.from({ length: k * k }, () => [az(), az()]); return (u, v) => { const x = u * k, y = v * k, X = Math.floor(x), Y = Math.floor(y); let a = 9, b = 9; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const p = P[((Y + j + k) % k) * k + (X + i + k) % k], d = Math.hypot(X + i + p[0] - x, Y + j + p[1] - y); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return [a, b]; }; }
export const pielN = () => { const c = celdas(22, 3), f = celdas(47, 5); return relieve('piel', 512, .060, 3.2, (u, v) => { const [a, b] = c(u, v), [p, q] = f(u, v); return Math.min(1, (b - a) * 2.6) * .75 + Math.min(1, (q - p) * 2.2) * .25; }); };
export const perforadoN = () => { const c = celdas(30, 9); return relieve('perf', 512, .072, 4.0, (u, v) => { // canales acolchados con agujeritos y costura
  const ca = v * 2 % 1, lomo = Math.sqrt(Math.max(0, 1 - (ca * 2 - 1) ** 2)), cost = Math.abs(ca - .5) > .462 ? 1 : 0, pun = cost && (u * 18 % 1) < .68 ? .55 : 0, x = u * 16, y = v * 16, o = Math.floor(y) % 2 * .5, d = Math.hypot((x + o) % 1 - .5, y % 1 - .5), ag = Math.abs(ca - .5) < .36 && d < .20 ? -.9 : 0, [a, b] = c(u, v); return lomo * 2.6 + pun + ag * .9 + Math.min(1, (b - a) * 2.5) * .16; }); };
export const bordadoN = () => relieve('bord', 128, .0072, 2.6, (u, v) => { const x = (u + v * .35 + 1) * 8 % 1, l = Math.floor((u + v * .35 + 1) * 8), z = (v * 2 + (l % 3) / 3) % 1; return Math.sqrt(Math.max(0, 1 - (x * 2 - 1) ** 2)) * .9 - (z < .05 ? .55 : 0); });
export const tejido = () => relieve('termica', 128, .026, 3.0, (u, v) => { const x = u * 6 % 1, y = v * 6 % 1, b = Math.max(Math.abs(x * 2 - 1), Math.abs(y * 2 - 1)); return Math.pow(b, 3) * 1.1 + .12 * Math.sin(u * TAU * 48) * Math.sin(v * TAU * 48); });
export const mezclillaN = () => relieve('mezcl', 128, .020, 2.0, (u, v) => .5 + .5 * Math.sin((u + v) * TAU * 16) + .22 * Math.sin(v * TAU * 32));
export const granoN = () => { const c = celdas(34, 7); return relieve('grano', 256, .045, 2.6, (u, v) => { const [a, b] = c(u, v); return Math.min(1, (b - a) * 2); }); };
export const huleN = () => { const c = celdas(40, 11); return relieve('hule', 256, .11, 1.3, (u, v) => { const [a] = c(u, v); return a * .8 + .25 * Math.sin(v * TAU * 40); }); };
export const alfombraN = () => { const c = celdas(56, 17); return relieve('alf', 256, .06, 4.5, (u, v) => 1 - Math.min(1, c(u, v)[0] * 1.5)); };
export const colerN = () => { const c = celdas(64, 21); return relieve('hojuela', 256, .05, .9, (u, v) => { const X = Math.sin(c(u, v)[0] * 91.7) * 43758; return X - Math.floor(X); }); };
export const fundidoN = () => { const c = celdas(48, 23), f = celdas(19, 29); return relieve('fund', 256, .07, 2.4, (u, v) => c(u, v)[0] * .8 + f(u, v)[0] * .5); };
export const lamN = () => relieve('lamina', 128, 1.2, 9, (u) => { const x = u * 6 % 1; return x < .1 ? x * 10 : x < .42 ? 1 : x < .52 ? (0.52 - x) * 10 : 0; });
