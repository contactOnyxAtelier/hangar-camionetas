// El paso del dia: una sola variable (el arco) mueve sol, luna, estrellas, colores y luz.
import * as THREE from 'three';
const RAD = Math.PI / 180, cl = THREE.MathUtils.clamp, ss = THREE.MathUtils.smoothstep, sss = THREE.MathUtils.smootherstep;
// arco en grados: dia 57, atardecer 159, noche 270 y de vuelta al dia en 417
export const ARCO = { dia: 57, tarde: 159, noche: 270 };
const CREP = { alto: '#141b3c', medio: '#6d3f6b', bajo: '#e0704a', sol: '#ff7038', solI: 1.6, amb: ['#8a7fae', '#5a4038', 2.3], tierra: '#744a38', pasto: '#4d4433', niebla: '#7c5164', env: 1.15 }, ALBA = { alto: '#26477f', medio: '#c98fa0', bajo: '#ffd0a0', sol: '#ffc08a', solI: 2.6, amb: ['#c0b8d8', '#7c6250', 2.2], tierra: '#8a6248', pasto: '#5c5735', niebla: '#d3a79c', env: 1.2 };
// azimut y altura (grados) en puntos del arco
const SOL = [[-60, -215, -30], [-15, 103, -4], [12, 98, 14], [57, 57.5, 52.5], [95, 10, 66], [130, -48, 45], [159, -69.4, 19.3], [180, -74, 3], [200, -78, -9], [240, -100, -30], [300, -215, -30], [345, -257, -4], [372, -262, 14], [417, -302.5, 52.5], [455, -350, 66], [490, -408, 45], [519, -429.4, 19.3], [560, -438, -9]];
const LUNA = [[190, -110, -14], [218, -122, -3], [270, -160, 35], [315, -188, 33], [350, -212, 6], [372, -224, -14]];
const VISTA = [[57, 10, 32], [95, -5, 36], [130, -40, 28], [159, -67, 19], [200, -78, 17], [228, -118, 21], [246, -143, 25], [270, -158, 28], [315, -200, 30], [350, -249, 17], [385, -268, 20], [417, -290, 30], [455, -346, 35], [519, -422, 19]];
const HORA = [[57, 13], [159, 19.1], [270, 23.5], [348, 30.3], [417, 37], [519, 43.1]];
function curva(K, x, j) { // une los puntos sin esquinas
  let i = 0; while (i < K.length - 2 && x > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], h = b[0] - a[0], u = cl((x - a[0]) / h, 0, 1), P = K[i - 1] || a, Q = K[i + 2] || b, m0 = i ? (b[j] - P[j]) / (b[0] - P[0]) * h : b[j] - a[j], m1 = K[i + 2] ? (Q[j] - a[j]) / (Q[0] - a[0]) * h : b[j] - a[j], u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * m1;
}
const LADO = new THREE.Vector3(.62, .55, -.35).normalize(); // de noche alumbra un poco de costado para que la camioneta no quede en silueta
const dirDe = (v, az, el) => v.set(Math.sin(az * RAD) * Math.cos(el * RAD), Math.sin(el * RAD), Math.cos(az * RAD) * Math.cos(el * RAD));
export const CIELO_GLSL = `vec3 astros(vec3 c,vec3 d,float y){
  float s=max(dot(d,dir),0.);c+=sol*(pow(s,900.)*7.+smoothstep(.99925,.99955,s)*4.+pow(s,34.)*.42+pow(s,5.)*.16)*(1.-noche);
  if(noche>.02){float fi=asin(clamp(d.z,-1.,1.))*112.,j=floor(fi),n=floor(cos((j+.5)/112.)*703.),w=(atan(d.y,d.x)+astro)*n/6.28318;vec2 i=vec2(floor(w),j);float h=hs(i+.37);c+=noche*noche*step(.985,h)*smoothstep(.42,.0,length(vec2(fract(w),fract(fi))-.5))*smoothstep(.06,.26,y)*(.35+1.1*hs(i+4.))*mix(vec3(1.,.90,.78),vec3(.80,.89,1.),hs(i+9.));
    float l=max(dot(d,luna),0.),kl=smoothstep(.25,.8,noche);c+=vec3(.62,.74,1.)*(pow(l,420.)*.38+pow(l,30.)*.10)*kl;vec3 t1=normalize(cross(vec3(0.,1.,0.),luna)),t2=cross(luna,t1);vec2 m=vec2(dot(d,t1),dot(d,t2))/.044;float r=dot(m,m);
    if(l>.99&&r<1.1){float cr=ns(m*1.9+11.)*.6+ns(m*4.6+3.)*.4;c=mix(c,vec3(.97,.96,.90)*(1.12-.52*smoothstep(.42,.66,cr))*(1.-.22*r),smoothstep(1.,.90,r)*kl);}}
  return c;}`;
export function creaHoras({ renderer, uC, U, sol, amb, faro, refM, cieloM, polvo, api, MOMENTOS }) {
  const CC = ['alto', 'medio', 'bajo', 'sol', 'tierra', 'pasto', 'niebla'], lee = (m, n) => { const o = { n, solI: m.solI, amb2: m.amb[2], env: m.env, a0: new THREE.Color(m.amb[0]), a1: new THREE.Color(m.amb[1]) }; for (const c of CC) o[c] = new THREE.Color(m[c]); return o; };
  const D = lee(MOMENTOS.dia, 0), T = lee(MOMENTOS.tarde, 0), N = lee(MOMENTOS.noche, 1), C = lee(CREP, .5), A = lee(ALBA, .18), K = [[57, D], [92, D], [159, T], [193, C], [240, N], [306, N], [350, A], [400, D], [452, D], [519, T]];
  const luz = new THREE.Vector3(0, 1, 0), c1 = new THREE.Color(), envs = {}; let arco = 159, G = null;
  api.niebla = new THREE.Color(); api.envK = 1; api.env = null; api.prende = 1; api.dens = .0078;
  const pinta = (x) => {
    arco = x; let i = 0; while (i < K.length - 2 && x > K[i + 1][0]) i++; const [xa, a] = K[i], [xb, b] = K[i + 1], u = ss(x, xa, xb), mz = (q) => a[q] + (b[q] - a[q]) * u, co = (o, q) => o.copy(a[q]).lerp(b[q], u);
    for (const q of ['alto', 'medio', 'bajo', 'sol']) co(uC[q].value, q); const n = uC.noche.value = mz('n'); dirDe(uC.dir.value, curva(SOL, x, 1), curva(SOL, x, 2)); const lx = cl(x, 190, 372); dirDe(uC.luna.value, curva(LUNA, lx, 1), curva(LUNA, lx, 2)); uC.astro.value = -x * RAD * .8;
    // alumbra el sol mientras esta arriba; despues, la luna
    const ws = ss(uC.dir.value.y, -.03, .16), wl = ss(uC.luna.value.y, .0, .34) * ss(n, .5, .95), de = ws > .001 ? uC.dir.value : uC.luna.value; luz.copy(de); if (ws <= .001) luz.copy(LADO); if (luz.y < .10) luz.y = .10; luz.normalize(); co(sol.color, 'sol'); sol.intensity = mz('solI') * (ws > .001 ? ws : wl);
    co(amb.color, 'a0'); co(amb.groundColor, 'a1'); amb.intensity = mz('amb2'); co(U.uTi.value, 'tierra'); co(U.uPa.value, 'pasto'); co(api.niebla, 'niebla'); polvo.copy(U.uTi.value).lerp(api.niebla, .55).multiplyScalar(1.15 - .8 * n); const f = ss(n, .35, .9); faro.intensity = api.osc = f; U.uSo.value.copy(luz); U.uSk.value = Math.min(.62, sol.intensity * .16) * (1 - .45 * n); refM.emissiveIntensity = .5 + 1.7 * f; api.dens = .0078 + .0032 * n; api.envK = mz('env'); api.prende = uC.dir.value.y < .42 ? 1 : 0;
  };
  const esc = new THREE.Scene(), pisoM = new THREE.MeshBasicMaterial(), reflejo = (k) => { if (envs[k]) return envs[k]; const x0 = arco; pinta(ARCO[k]); if (!esc.children.length) { const p = new THREE.Mesh(new THREE.CircleGeometry(39, 32), pisoM); p.rotation.x = -Math.PI / 2; p.position.y = -1.2; esc.add(new THREE.Mesh(new THREE.SphereGeometry(40, 32, 20), cieloM), p); } pisoM.color.copy(U.uTi.value).multiplyScalar(k === 'noche' ? .12 : .55); G ||= new THREE.PMREMGenerator(renderer); envs[k] = G.fromScene(esc, .015, .1, 100).texture; pinta(x0); return envs[k]; };
  return { luz, reflejos() { for (const k in ARCO) reflejo(k); }, fija(k) { api.env = reflejo(k); pinta(ARCO[k]); },
    traza(de, a) { // siempre hacia adelante en el tiempo, como en la vida
      const x0 = ARCO[de]; let x1 = ARCO[a]; if (x1 <= x0) x1 += 360; const largo = x1 - x0 > 170, dur = largo ? 7.6 : 5.6, V = { t: 0, dur, k: a, s: 0, sy: 0, az: 0, el: 0, hora: 13, fin: false };
      V.paso = (dt) => { V.t += dt; const u = Math.min(1, V.t / dur), e = sss(u, .12, .90), x = x0 + (x1 - x0) * e, ant = arco; pinta(x); uC.nube.value += (x - ant) * .011; V.s = sss(u, 0, .27) * (1 - sss(u, .72, 1)); V.sy = sss(u, 0, .34) * (1 - sss(u, .66, 1)); V.az = curva(VISTA, x, 1); V.el = curva(VISTA, x, 2); let i = 0; while (i < HORA.length - 2 && x > HORA[i + 1][0]) i++; V.hora = THREE.MathUtils.mapLinear(x, HORA[i][0], HORA[i + 1][0], HORA[i][1], HORA[i + 1][1]) % 24; const q = Math.abs(u - .60); api.envK *= 1 - .75 * (1 - ss(q, 0, .16)); if (u >= .60) api.env = reflejo(a); if (u >= 1) { pinta(ARCO[a]); V.fin = true; api.viaje = null; } }; return V; } };
}
