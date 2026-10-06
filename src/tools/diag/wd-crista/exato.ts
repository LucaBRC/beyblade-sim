// claude---(wd-crista)
// Contato EXATO esfera × campo de altura, só para o diagnóstico (nada disto entra no sim): o ponto da superfície mais próximo do
// centro, achado por varredura (passo `PASSO` em x e z dentro de um disco de raio R + folga em volta do centro, com refino local),
// usando só o Chao do sim (altura). Devolve penetração = R − distância e normal = (centro − ponto)/distância.
// `aplicarContatoExato()` troca MODELOS.bola.contato por esta versão (só em memória, só no processo do script).
import type { Chao } from '../../../sim/chao.ts';
import type { Vec3 } from '../../../core/vec3.ts';
import { add, rotate, v, sub, scale } from './util.ts';
import { MODELOS } from '../../../sim/tips/index.ts';
import { GIRO_PURO } from '../../../sim/contensou.ts';
import type { PontaSpec } from '../../../sim/bey-spec.ts';
import type { Corpo } from '../../../sim/corpo.ts';

export interface Exato { readonly pen: number; readonly normal: Vec3; readonly ponto: Vec3 }

const PASSO = 0.0002; // 0,2 mm na varredura grossa
const REFINO = 0.00002; // 20 µm no refino

/** centro da esfera (m), raio R (m): o contato exato, ou null se a esfera não encosta. */
export function contatoExato(chao: Chao, c: Vec3, R: number): Exato | null {
  let melhor = Infinity, bx = c.x, bz = c.z;
  const alcance = R * 1.2;
  const tenta = (x: number, z: number): void => {
    const dy = c.y - chao.altura(x, z), dx = x - c.x, dz = z - c.z;
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 < melhor) { melhor = d2; bx = x; bz = z; }
  };
  for (
    let dx = -alcance; dx <= alcance; dx += PASSO
  ) for (let dz = -alcance; dz <= alcance; dz += PASSO) if (dx * dx + dz * dz <= alcance * alcance) tenta(c.x + dx, c.z + dz);
  const x0 = bx, z0 = bz;
  for (let dx = -PASSO; dx <= PASSO; dx += REFINO) for (let dz = -PASSO; dz <= PASSO; dz += REFINO) tenta(x0 + dx, z0 + dz);
  const d = Math.sqrt(melhor);
  if (!(d < R) || d === 0) return null;
  const ponto = v(bx, chao.altura(bx, bz), bz);
  return { pen: R - d, normal: scale(sub(c, ponto), 1 / d), ponto };
}

const ORIGINAL = MODELOS.bola.contato;
export function restaurarContato(): void { (MODELOS.bola as { contato: unknown }).contato = ORIGINAL; }

/** Troca o modelo da bola por este contato exato (mesma saída; raioGiro e pressão iguais). Só o diagnóstico. */
export function aplicarContatoExato(): void {
  (MODELOS.bola as { contato: unknown }).contato = (c: Corpo, chao: Chao, ponta: PontaSpec = c.spec.ponta) => {
    const { raio: R, raioGiro } = ponta;
    const centro = add(c.p, rotate(c.q, v(0, -c.spec.l + R, 0)));
    // longe: sem varredura (margem de 8 mm > relevo local)
    if (centro.y - chao.altura(centro.x, centro.z) > R + 0.008 && Math.hypot(centro.x, centro.z) < 0.15) return null;
    const e = contatoExato(chao, centro, R);
    if (!e) return null;
    return {
      ponto: sub(centro, scale(e.normal, R)), normal: e.normal, profundidade: e.pen, raioGiro, raioContato: raioGiro / GIRO_PURO.hertz, pressao: 'hertz'
    };
  };
}

type ModeloBola = typeof MODELOS.bola.contato;
const poe = (f: ModeloBola): void => { (MODELOS.bola as { contato: unknown }).contato = f; };

/** Contrafactual B: o plano local passa pelo ponto de contato ESTIMADO (centro − R·n, K iterações de ponto fixo) em vez do ponto sob o centro. */
export function aplicarContatoIterado(K: number): void {
  poe((c: Corpo, chao: Chao, ponta: PontaSpec = c.spec.ponta) => {
    const { raio: R, raioGiro } = ponta;
    const centro = add(c.p, rotate(c.q, v(0, -c.spec.l + R, 0)));
    let n = chao.normal(centro.x, centro.z);
    let sx = centro.x, sz = centro.z;
    for (let i = 0; i < K; i++) { sx = centro.x - R * n.x; sz = centro.z - R * n.z; n = chao.normal(sx, sz); }
    const S = v(sx, chao.altura(sx, sz), sz);
    const d = (centro.x - S.x) * n.x + (centro.y - S.y) * n.y + (centro.z - S.z) * n.z;
    if (!(R - d > 0)) return null;
    return { ponto: sub(centro, scale(n, R)), normal: n, profundidade: R - d, raioGiro, raioContato: raioGiro / GIRO_PURO.hertz, pressao: 'hertz' };
  });
}

/** Contrafactual C: o modelo de hoje com a penetração limitada a `teto` (m): equivale a baixar o teto da velocidade de Baumgarte (BETA/dt·teto). */
export function aplicarTetoPenetracao(teto: number): void {
  const orig = ORIGINAL;
  poe((c: Corpo, chao: Chao, ponta?: PontaSpec) => {
    const k = orig(c, chao, ponta);
    return k && k.profundidade > teto ? { ...k, profundidade: teto } : k;
  });
}
