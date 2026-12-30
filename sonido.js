// Sonidos: golpes reales de uso libre (earshot, de grabaciones de dominio publico) mas motor, aire y musica fabricados aqui.
let ctx, sal, rev, ruido, on = true, motor, mus, camino; const B = {}, vuelta = {};
const LISTA = 'aire aire_hondo aire_largo arranque golpe grava_1 grava_2 interruptor_1 interruptor_2 interruptor_3 matraca metal nitro_cohete nitro_flama nitro_golpe palanca paso_1 paso_2 paso_3 paso_4 paso_5 porton puerta_abre puerta_cierra_1 puerta_cierra_2 radio spray taladro tecla_1 tecla_2 viento'.split(' '), crudo = {};
// se bajan antes del primer toque y se abren cuando el navegador deja sonar
export const precarga = () => Promise.all(LISTA.map((n) => fetch(`sonidos/${n}.mp3`).then((r) => r.ok ? r.arrayBuffer() : null).then((b) => { crudo[n] = b; if (ctx) abre(n); }).catch(() => 0)));
const abre = (n) => { const b = crudo[n]; if (!b || B[n]) return; crudo[n] = null; ctx.decodeAudioData(b, (d) => { B[n] = d; }, () => 0); };
// toca una muestra: volumen, eco, tono, donde empieza, cuanto dura, a que lado y en cuanto tiempo
function toca(n, vol = 1, { eco = .35, tono = 1, de = 0, dur, lado = 0, en = 0, lp, bucle, entra = .004 } = {}) {
  if (!ctx || !B[n]) return null; const t = ctx.currentTime + en, s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null, e = ctx.createGain(); s.buffer = B[n]; s.playbackRate.value = tono; s.loop = !!bucle; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + entra); if (dur) { g.gain.setValueAtTime(vol, t + Math.max(entra, dur * .7)); g.gain.linearRampToValueAtTime(0, t + dur); }
  let u = s; if (lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; u.connect(f); u = f; } u.connect(g); let q = g; if (p) { p.pan.value = lado; g.connect(p); q = p; } q.connect(sal); e.gain.value = eco; q.connect(e).connect(rev); s.start(t, de); if (dur) s.stop(t + dur + .05); return { s, g };
}
const gira = (n, k) => { vuelta[n] = ((vuelta[n] || 0) + 1) % k; return n + '_' + (vuelta[n] + 1); }, vary = (a = .06) => 1 + (Math.random() - .5) * 2 * a;
// se arma durante la carga; al primer toque solo se le da paso
export function iniciar() { alista(); ctx?.resume(); }
export function alista() {
  if (ctx) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C(); sal = ctx.createGain(); sal.gain.value = on ? .9 : 0; const lim = ctx.createDynamicsCompressor(); sal.connect(lim).connect(ctx.destination);
  const n = ctx.sampleRate * 2; ruido = ctx.createBuffer(1, n, ctx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const ir = ctx.createBuffer(2, ctx.sampleRate * 1.9, ctx.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); let lp = 0; for (let i = 0; i < q.length; i++) { const t = i / q.length; lp += (Math.random() * 2 - 1 - lp) * (.55 - .45 * t); q[i] = lp * (1 - t) ** 3.2; } } rev = ctx.createConvolver(); rev.buffer = ir; const rg = ctx.createGain(); rg.gain.value = .55; rev.connect(rg).connect(sal);
  const z = ctx.createBufferSource(); z.buffer = ruido; z.loop = true; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 130; const g = ctx.createGain(); g.gain.value = .07; z.connect(f).connect(g).connect(sal); z.start(); for (const q of LISTA) abre(q);
}
export const prende = (v) => { on = v; if (sal) sal.gain.setTargetAtTime(v ? .9 : 0, ctx.currentTime, .05); };
function golpe(f0, f1, dur, vol, eco = .5) { if (!ctx) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0004, t + dur); o.connect(g); g.connect(sal); const e = ctx.createGain(); e.gain.value = eco; g.connect(e).connect(rev); o.start(t); o.stop(t + dur); }
function soplo(tipo, f0, f1, q, dur, vol, eco = .4, ata = .005) { if (!ctx) return; const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruido; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0004, t); g.gain.exponentialRampToValueAtTime(vol, t + ata); g.gain.exponentialRampToValueAtTime(.0004, t + dur); s.connect(f).connect(g); g.connect(sal); const e = ctx.createGain(); e.gain.value = eco; g.connect(e).connect(rev); s.start(t, Math.random()); s.stop(t + dur); }
const PASO0 = { paso_1: .12, paso_2: .03, paso_3: .53, paso_4: 0, paso_5: .54 };
export const paso = (lado = 0) => { const n = gira('paso', 5); if (!toca(n, .85 + Math.random() * .25, { de: PASO0[n], dur: .32, eco: .8, tono: vary(.05), lado })) { golpe(120, 55, .09, .22, .35); soplo('bandpass', 1500, 500, 1.2, .07, .13, .5); } };
export const luces = (i = 0) => { toca(gira('interruptor', 3), .8, { eco: 1.1, tono: .74 + Math.random() * .1, lado: (i % 2 ? .4 : -.4) }); golpe(78, 34, .5, .42, .8); };
export const apagon = () => { toca('palanca', .9, { eco: .9, tono: .85, dur: 1.6 }); golpe(70, 28, .7, .5, .9); };
export const palanca = () => toca('palanca', 1.25, { eco: 1 });
export const porton = () => { toca('porton', .7, { dur: 3.4, eco: .9, tono: 1.2, de: .2 }); toca('aire_hondo', .8, { eco: .8, tono: .8 }); };
export const lama = (i) => { toca('metal', .10, { tono: .5 + i * .012, eco: .8, lado: (i / 13) - 1 }); };
export const puertaAbre = (lado = 0) => { toca('tecla_1', .7, { tono: .6, lado }); if (!toca('puerta_abre', .95, { dur: .75, eco: .4, tono: 1.18, lado })) soplo('bandpass', 900, 260, 2, .10, .35, .4); toca('aire', .22, { en: .25, tono: .7, lado, lp: 1400 }); };
export const puertaCierra = (lado = 0) => { if (!toca(gira('puerta_cierra', 2), 1.5, { eco: .5, tono: vary(.03), lado })) golpe(140, 50, .16, .4, .45); golpe(92, 44, .16, .34, .35); };
export const cofreAbre = () => { toca('interruptor_1', .8, { tono: .8 }); toca('aire', .3, { en: .2, tono: .55, lp: 1100 }); soplo('bandpass', 2600, 900, 1.5, 1.2, .05, .3, .3); };
export const cofreCierra = () => { toca('puerta_cierra_1', 1.6, { eco: .6, tono: .82 }); golpe(80, 36, .22, .42, .5); };
export const tapaAbre = () => { toca('interruptor_2', .8, { tono: .9 }); soplo('lowpass', 700, 300, 1.2, 1.1, .08, .3, .3); };
export const tapaTope = () => { toca('golpe', 1.1, { eco: .5, tono: .9 }); toca('metal', .12, { tono: .4, eco: .6 }); };
export const puerta = () => puertaCierra();
export const pintura = () => { if (!toca('spray', .55, { dur: 1.15, eco: .4 })) soplo('bandpass', 700, 5200, .9, 1.0, .16, .5, .35); };
export const rines = () => { toca('taladro', .22, { dur: .55, tono: 1.5, eco: .4, de: .35 }); toca('matraca', .8, { en: .45, dur: .75, tono: 1.15, eco: .45 }); toca('golpe', .7, { en: 1.05, tono: 1.1 }); };
export const barrido = () => { toca('aire_largo', .55, { eco: .6, dur: 1.9, tono: 1.25 }); golpe(180, 620, 1.1, .04, .7); };
export const tic = () => { if (!toca(gira('tecla', 2), .55, { eco: .12, tono: vary(.08) })) golpe(1500, 900, .03, .07, .15); };
export const aire = (tono = 1) => { if (!toca('aire', .6, { tono, eco: .5 })) soplo('bandpass', 420, 1500, 1.2, .7, .14, .6, .2); };
export const aireHondo = () => toca('aire_hondo', .75, { eco: .7 });
export const puntada = () => { golpe(2100 + Math.random() * 500, 1500, .018, .030, .2); };
export const impacto = (k = 1) => { golpe(86, 26, 1.15, .75 * k, .9); toca('golpe', .8 * k, { tono: .62, eco: 1 }); soplo('lowpass', 1600, 90, .7, .6, .16 * k, .9); };
// musica de entrada y colchon del hangar, compuesta aqui: bajo, quinta y pulso grave
export function musica(tipo) {
  if (!ctx) return; const t = ctx.currentTime; if (mus) { const m = mus; mus = null; m.g.gain.cancelScheduledValues(t); m.g.gain.setTargetAtTime(0, t, .7); setTimeout(() => m.o.forEach((o) => { try { o.stop(); } catch {} }), 3500); } if (!tipo) return;
  const g = ctx.createGain(), f = ctx.createBiquadFilter(), o = []; f.type = 'lowpass'; f.Q.value = .7; f.connect(g).connect(sal); const e = ctx.createGain(); e.gain.value = .5; g.connect(e).connect(rev); g.gain.setValueAtTime(0, t);
  const voz = (hz, tp, v, det = 0) => { const a = ctx.createOscillator(), b = ctx.createGain(); a.type = tp; a.frequency.value = hz; a.detune.value = det; b.gain.value = v; a.connect(b).connect(f); a.start(t); o.push(a); return a; };
  const intro = tipo === 'intro', R0 = 43.65; voz(R0, 'sine', .55); for (const d of [-7, 6]) { voz(R0 * 2, 'sawtooth', .13, d); voz(R0 * 3, 'sawtooth', .075, d * 1.3); } if (intro) for (const d of [-9, 8]) voz(R0 * 4.8, 'sawtooth', .04, d);
  if (intro) { g.gain.linearRampToValueAtTime(.42, t + 1.6); f.frequency.setValueAtTime(110, t); f.frequency.exponentialRampToValueAtTime(260, t + 5); f.frequency.exponentialRampToValueAtTime(1100, t + 13); for (let i = 0; i < 20; i++) { const a = ctx.createOscillator(), b = ctx.createGain(), q = t + 1.0 + i * .714; a.frequency.setValueAtTime(92, q); a.frequency.exponentialRampToValueAtTime(36, q + .22); b.gain.setValueAtTime(0, q); b.gain.linearRampToValueAtTime(i % 4 ? .30 : .5, q + .008); b.gain.exponentialRampToValueAtTime(.001, q + .34); a.connect(b).connect(g); a.start(q); a.stop(q + .4); o.push(a); } }
  else { g.gain.linearRampToValueAtTime(.075, t + 3); f.frequency.value = 300; const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = .07; lg.gain.value = 110; l.connect(lg).connect(f.frequency); l.start(t); o.push(l); }
  mus = { g, o };
}
export function lluvia(v) { if (!ctx) return; if (v && !camino?.ll) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), h = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruido; s.loop = true; f.type = 'lowpass'; f.frequency.value = 5200; h.type = 'highpass'; h.frequency.value = 900; g.gain.value = 0; g.gain.setTargetAtTime(.030, ctx.currentTime, .6); s.connect(f).connect(h).connect(g).connect(sal); s.start(); camino = { ...(camino || {}), ll: { s, g } }; } else if (!v && camino?.ll) { const l = camino.ll; l.g.gain.setTargetAtTime(0, ctx.currentTime, .5); l.s.stop(ctx.currentTime + 3); camino.ll = null; } }
// carretera: rodado, viento y motor siguen la velocidad
export function ruta(v) {
  if (!ctx) return; if (!v) { if (camino?.r) { const r = camino.r; camino.r = null; for (const q of r) { q.g.gain.setTargetAtTime(0, ctx.currentTime, .3); q.s.stop(ctx.currentTime + 2); } } return; }
  if (camino?.r) return; const mk = (buf, tipo, fr, tono = 1) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = buf; s.loop = true; s.playbackRate.value = tono; f.type = tipo; f.frequency.value = fr; f.Q.value = .6; g.gain.value = 0; s.connect(f).connect(g).connect(sal); s.start(); return { s, f, g }; }; camino = { ...(camino || {}), r: [mk(ruido, 'lowpass', 320), mk(B.viento || ruido, 'lowpass', 1600), mk(ruido, 'bandpass', 2100, .6)] };
}
export function rutaVel(k, tierra, rpm) { if (!ctx || !camino?.r) return; const t = ctx.currentTime, [a, b, c] = camino.r; a.g.gain.setTargetAtTime(k * (tierra ? .34 : .20), t, .15); a.f.frequency.setTargetAtTime(160 + k * (tierra ? 420 : 520), t, .15); b.g.gain.setTargetAtTime(.10 + k * k * .55, t, .2); c.g.gain.setTargetAtTime(tierra ? k * .075 : k * .012, t, .15); if (motor) { motor.s.playbackRate.setTargetAtTime(rpm, t, .07); motor.f.frequency.setTargetAtTime(420 + rpm * 420, t, .1); motor.g.gain.setTargetAtTime((.20 + Math.min(.26, rpm * .055)) * (radio_ ? .45 : 1), t, .12); } }
// radio: un solo mensaje; mientras suena, el motor baja un poco
let radio_ = null; export const radioSuena = () => !!radio_;
export function radio(v, fin) { if (radio_) { const r = radio_; radio_ = null; clearTimeout(r.f); if (r.n) { r.n.g.gain.cancelScheduledValues(ctx.currentTime); r.n.g.gain.setTargetAtTime(0, ctx.currentTime, .03); } } if (!v) return; const n = toca('radio', 1.25, { eco: .06 }); radio_ = { n, f: setTimeout(() => { radio_ = null; fin?.(); }, 5303) }; }
// nitro: golpe de presion, flamazo y rugido; al soltar, la valvula escupe el aire
let rugido = null; export function nitro(v) { if (!ctx) return; const t = ctx.currentTime; if (v) { toca('nitro_golpe', .85, { eco: .5, de: .22, tono: 1.1 }); toca('nitro_flama', 1.0, { eco: .6, tono: 1.15 }); rugido = toca('nitro_cohete', .72, { eco: .35, tono: 1.12, entra: .12 }); golpe(96, 27, .9, .75, .5); soplo('bandpass', 1500, 6800, 7, 1.7, .11, .3, .9); } else { if (rugido) { rugido.g.gain.cancelScheduledValues(t); rugido.g.gain.setTargetAtTime(0, t, .10); rugido = null; } soplo('bandpass', 5600, 1100, 1.3, .55, .30, .6, .012); setTimeout(() => soplo('bandpass', 4200, 1500, 1.6, .20, .16, .5), 210); } }
export const nitroListo = () => { toca('tecla_2', .5, { tono: 1.35, eco: .4 }); golpe(520, 1040, .13, .05, .5); };
export const nitroVacio = () => soplo('bandpass', 2600, 1700, 2, .09, .10, .1);
export const piedrita = () => toca(gira('grava', 2), .16, { dur: .25, de: Math.random() * 2.4, tono: 1.3, lado: Math.random() - .5, eco: .1 });
export function arrancar(cil) {
  if (!ctx || motor) return; const sr = ctx.sampleRate, hz = cil === 6 ? 33 : 24, ciclos = cil * 6, n = Math.round(sr / hz * ciclos), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0), paso = n / ciclos;
  for (let k = 0; k < ciclos; k++) { const c = k % cil, am = 1 + [0, -.10, .07, -.05, .09, -.08][c], i0 = Math.round(k * paso + [0, .012, -.01, .014, -.012, .006][c] * paso); let lp = 0; for (let i = 0; i < paso * 2.4; i++) { const t = i / sr, e = Math.exp(-t * 34), j = (i0 + i + n) % n; lp += (Math.random() * 2 - 1 - lp) * .10; d[j] += am * (Math.sin(t * 6.283 * 62) * e * .8 + Math.sin(t * 6.283 * 128 + .4) * Math.exp(-t * 55) * .5 + Math.sin(t * 6.283 * 245) * Math.exp(-t * 95) * .22 + lp * Math.exp(-t * 48) * .8); } }
  let mx = 0; for (const v of d) mx = Math.max(mx, Math.abs(v)); for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] / mx * 1.7);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), e = ctx.createGain(); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 520; g.gain.value = 0; e.gain.value = .22; s.connect(f).connect(g); g.connect(sal); g.connect(e).connect(rev); const t = ctx.currentTime;
  if (!toca('arranque', .55, { de: .35, dur: 1.5, eco: .3 })) for (let i = 0; i < 4; i++) setTimeout(() => soplo('bandpass', 420, 300, 4, .10, .22, .3), i * 130); s.playbackRate.setValueAtTime(.55, t + .5); s.playbackRate.linearRampToValueAtTime(1.75, t + .85); s.playbackRate.setTargetAtTime(1, t + 1.05, .35); g.gain.setValueAtTime(0, t + .5); g.gain.linearRampToValueAtTime(.55, t + .7); g.gain.setTargetAtTime(.36, t + 1.2, .4); s.start(t + .5); motor = { s, f, g };
}
export function acelerar(v) { if (!motor) return; const t = ctx.currentTime; for (const p of [motor.s.playbackRate, motor.f.frequency, motor.g.gain]) p.cancelScheduledValues(t); motor.s.playbackRate.setTargetAtTime(v ? 4.1 : 1, t, v ? .28 : .42); motor.f.frequency.setTargetAtTime(v ? 2300 : 520, t, .3); motor.g.gain.setTargetAtTime(v ? .62 : .36, t, .15); }
export function apagar() { if (!motor) return; const m = motor, t = ctx.currentTime; motor = null; m.s.playbackRate.cancelScheduledValues(t); m.s.playbackRate.setTargetAtTime(.3, t, .22); m.g.gain.cancelScheduledValues(t); m.g.gain.setTargetAtTime(0, t, .16); m.s.stop(t + 1.2); }
export const encendido = () => !!motor;
export const despierta = () => ctx?.state === 'suspended' && ctx.resume();
