// claude---(vfx-opus)
// O shader das partículas das direções: um quadrado por instância, montado na GPU conforme a forma.
//   disco e estrela: de frente para a câmera · risco: esticado no eixo (cabeça cheia, cauda afinando) ·
//   lasca: o mesmo, eixo fixo (linhas de velocidade) · anel: deitado no plano da normal (aEixo), raio aTam.x.
// Largura mínima de 1,2 px (uPx): faísca fina não some nem cintila de longe. Um programa por mistura (aditiva, normal).

export const VERTICE = /* glsl */ `
attribute vec3 aPos;
attribute vec3 aEixo;
attribute vec2 aTam;
attribute vec4 aCor;
attribute vec4 aForma;
uniform float uPx;
varying vec2 vUv;
varying vec4 vCor;
varying vec4 vForma;
void main() {
  vec2 q = position.xy;
  vUv = q; vCor = aCor; vForma = aForma;
  float forma = aForma.x;
  vec4 mv;
  // claude---(vfx-astra) crescente achatado no piso, orientado pela normal horizontal.
  if (forma > 5.5) {
    mv = viewMatrix * vec4(aPos, 1.0);
    mv.xy += q * aTam.x * vec2(0.45, 1.0);
  } else if (forma > 4.5) {
    vec3 n = normalize(vec3(aEixo.x, 0.0, aEixo.z));
    vec3 lateral = vec3(-n.z, 0.0, n.x);
    mv = viewMatrix * vec4(aPos + (n * q.x * 0.45 + lateral * q.y) * aTam.x, 1.0);
  } else if (forma < 0.5 || (forma > 2.5 && forma < 3.5)) {
    mv = viewMatrix * vec4(aPos, 1.0);
    float r = max(aTam.x, 1.2 * uPx * -mv.z);
    mv.xy += q * r;
  } else if (forma > 1.5 && forma < 2.5) {
    vec3 n = normalize(aEixo);
    vec3 h = abs(n.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 u = normalize(cross(h, n));
    vec3 v = cross(n, u);
    mv = viewMatrix * vec4(aPos + (u * q.x + v * q.y) * aTam.x, 1.0);
  } else {
    vec3 a = (viewMatrix * vec4(aPos, 1.0)).xyz;
    vec3 e = (viewMatrix * vec4(aEixo, 0.0)).xyz;
    float le = length(e);
    vec3 dir = le > 1e-7 ? e / le : vec3(1.0, 0.0, 0.0);
    vec3 lado = cross(dir, normalize(a));
    float ll = length(lado);
    lado = ll > 1e-5 ? lado / ll : vec3(0.0, 1.0, 0.0);
    float w = max(aTam.y, 1.2 * uPx * -a.z);
    float t = q.x * 0.5 + 0.5;
    vec3 p = a - dir * le * (1.0 - t) + dir * w * q.x * 0.5 + lado * q.y * w;
    mv = vec4(p, 1.0);
  }
  gl_Position = projectionMatrix * mv;
}`;

export const FRAGMENTO = /* glsl */ `
varying vec2 vUv;
varying vec4 vCor;
varying vec4 vForma;
void main() {
  float forma = vForma.x, dura = vForma.y, esp = vForma.z, nucleo = vForma.w;
  vec2 a = abs(vUv);
  float r = length(vUv), m, miolo, borda = 0.0, sombra = 0.0;
  // claude---(vfx-astra) s? a frente da meia-lua; centro vazio preserva a silhueta.
  if (forma > 5.5) {
    m = (1.0 - smoothstep(0.5, 1.0, r));
    miolo = 1.0;
  } else if (forma > 4.5) {
    float arco = abs(length(vec2(vUv.x + 0.35, vUv.y)) - 0.88);
    m = (1.0 - smoothstep(0.05, 0.14, arco)) * smoothstep(-0.15, 0.2, vUv.x);
    miolo = 0.0;
  } else if (forma < 0.5) {
    m = mix(exp(-r * r * 4.0) * (1.0 - smoothstep(0.7, 1.0, r)), 1.0 - smoothstep(0.9, 0.98, r), dura);
    miolo = 1.0 - smoothstep(0.35, 0.5, r);
    borda = smoothstep(0.74, 0.8, r);
    sombra = step(0.12, dot(vUv, vec2(0.55, -0.65)));
  } else if (forma > 2.5 && forma < 3.5) {
    float s = sqrt(a.x) + sqrt(a.y);
    m = mix(pow(max(0.0, 1.0 - s), 1.6) * 2.0 + exp(-r * r * 30.0), 1.0 - smoothstep(0.9, 0.98, s), dura);
    miolo = 1.0 - smoothstep(0.45, 0.6, s);
    borda = smoothstep(0.78, 0.86, s);
  } else if (forma > 1.5 && forma < 2.5) {
    float banda = abs(r - (1.0 - esp * 0.5)) / (esp * 0.5);
    m = mix(exp(-banda * banda * 3.0) * (1.0 - step(1.0, r)), 1.0 - smoothstep(0.85, 1.0, banda), dura);
    miolo = 1.0 - smoothstep(0.2, 0.4, banda);
  } else {
    float t = vUv.x * 0.5 + 0.5;
    float e = a.y / mix(0.3, 1.0, t);
    m = mix(exp(-e * e * 3.0), 1.0 - smoothstep(0.85, 1.0, e), dura) * mix(mix(0.25, 1.0, t * t), 1.0, dura);
    miolo = (1.0 - smoothstep(0.25, 0.45, e)) * t;
    borda = smoothstep(0.6, 0.7, e);
  }
  if (m < 0.004) discard;
  vec3 cor = mix(vCor.rgb, vec3(1.0) * max(1.0, max(vCor.r, max(vCor.g, vCor.b))), miolo * nucleo);
  // cel (dura): contorno num tom mais escuro da própria cor e, no disco, o lado da sombra (duas cores, como no anime)
  cor *= 1.0 - dura * (0.5 * borda + 0.22 * sombra * (1.0 - borda));
  gl_FragColor = vec4(cor, clamp(vCor.a * m, 0.0, 1.0));
  #include <colorspace_fragment>
}`;
