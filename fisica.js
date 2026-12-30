// Suspension: la carroceria pesa sobre cuatro resortes con amortiguador, uno por llanta. El peso se va atras al acelerar, adelante al frenar y a los lados en curva.
const G4 = 22, IP = 1.9, IR = .45, PASO = 1 / 180; // rigidez por llanta y reparto de peso, por kilo de camioneta
export function creaSuspension() {
  const s = { y: 0, p: 0, r: 0, vy: 0, vp: 0, vr: 0 }, w0 = [0, 0, 0, 0], vw = [0, 0, 0, 0]; let resto = 0;
  return { s, quieta() { for (const k in s) s[k] = 0; w0.fill(0); resto = 0; },
    // ac: aceleracion hacia adelante, lat: hacia un lado, w: altura del piso bajo cada llanta, R: donde va cada llanta
    paso(dt, ac, lat, w, R) {
      dt = Math.min(dt, .1); const a = 11 * Math.tanh(ac / 11); for (let i = 0; i < 4; i++) vw[i] = Math.max(-1.2, Math.min(1.2, (w[i] - w0[i]) / Math.max(dt, .004))); resto += dt; const n = Math.floor(resto / PASO); resto -= n * PASO;
      for (let j = 0; j < n; j++) { let fy = 0, fp = -a * 1.75, fr = lat; const e = (j + 1) / n;
        for (let i = 0; i < 4; i++) { const q = R[i], x = q.x, z = q.z, alto = w0[i] + (w[i] - w0[i]) * e, h = s.y - z * s.p + x * s.r - alto, v = s.vy - z * s.vp + x * s.vr - vw[i]; // el amortiguador frena mas al estirarse que al hundirse, y al fondo hay un tope de hule
          let f = -G4 * h - (v > 0 ? 1.45 : 1.0) * v; if (h < -.095) f += -260 * (h + .095); else if (h > .10) f += -200 * (h - .10); fy += f; fp -= z * f; fr += x * f; }
        s.vy += fy * PASO; s.vp += fp / IP * PASO; s.vr += fr / IR * PASO; s.y += s.vy * PASO; s.p += s.vp * PASO; s.r += s.vr * PASO; }
      for (let i = 0; i < 4; i++) w0[i] = w[i]; return s; } };
}
