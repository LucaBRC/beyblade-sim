// claude---(passo-diag)
// O 1º choque bey × bey de um duelo, medido tick a tick, sem mexer no sim. Laço próprio (o do rodarDuelo, com
// `contato` e `materiais` à escolha): antes de cada passo guarda p, v, q e L dos dois corpos; depois, para cada ponto
// do par, roda o `preparar` exportado num corpo falso com o estado de antes (v.y − g·dt), que devolve o alvo e o
// salto que o solver viu. Assim o Σjn sai por ramo (especulativo s/h, especulativo com quique, penetrando com
// quique, penetrando sem quique), e o impulso como vetor J = Σ jn·n, contra m·Δv dos corpos.
// Episódio: do 1º tick com Σjn > 0 até o tick antes do 1º com Σjn = 0 (a definição do convergencia.fid.ts).

import { add, sub, scale, dot, len } from '../../../core/vec3.ts';
import type { Vec3 } from '../../../core/vec3.ts';
import type { Corpo } from '../../../sim/corpo.ts';
import { energiaCinetica } from '../../../sim/corpo.ts';
import { criarMundo, enfileirar, passo, hashMundo, GRAVIDADE } from '../../../sim/mundo.ts';
import type { Mundo } from '../../../sim/mundo.ts';
import { preparar, velocidadeRelativa } from '../../../sim/preparar.ts';
import type { ConfigContato } from '../../../sim/manifold.ts';
import type { TabelaMateriais } from '../../../sim/materiais.ts';
import type { Bancada } from '../../bancada/duelo.ts';
import { comandosDeLancamento } from '../../bancada/duelo.ts';

export type Ramo = 'espSH' | 'espQuique' | 'penQuique' | 'pen0';
export const RAMOS: readonly Ramo[] = ['espSH', 'espQuique', 'penQuique', 'pen0'];

interface Foto { p: Vec3; v: Vec3; L: Vec3; q: Corpo['q']; Et: number; Er: number }
const foto = (c: Corpo): Foto => {
  const Et = 0.5 * c.spec.massa * dot(c.v, c.v);
  return { p: c.p, v: c.v, L: c.L, q: c.q, Et, Er: energiaCinetica(c) - Et };
};

export interface Episodio {
  readonly t1: number; readonly ticks: number; readonly hash: string;
  readonly somaJn: number; readonly J: Vec3; readonly nMedia: Vec3;
  readonly porRamo: Record<Ramo, number>;
  /** ticks com algum ponto que chega a vn0 < −5 cm/s e leva impulso (recolisão), e pontos (total, ativos) por tick */
  readonly requique: number; readonly pontosMax: number; readonly ativosMedio: number;
  readonly antes: readonly [Foto, Foto]; readonly depois: readonly [Foto, Foto];
  /** deriva de v por segundo antes do episódio (ponta, gravidade), por corpo, medida em `janelaDeriva` s */
  readonly deriva: readonly [Vec3, Vec3];
  /** dEr/dt dos dois antes do episódio, W (a perda de giro pela ponta e pelo ar) */
  readonly derivaEr: number;
  /** vn0 do ponto que mais empurrou no 1º tick, m/s, e o e(v) do material nele */
  readonly vn0Primeiro: number; readonly eMaterial: number;
  /** no mesmo ponto: a parte de vn0 que vem dos centros ((v_a − v_b)·n), a folga (m) e o cos de n_h com a linha dos centros */
  /** P no tick do choque: o resto de Δp (o atrito do chão, N·s), Σjn e Σμ·jn dos contatos de P com o chão */
  readonly restoA: Vec3; readonly jnPontaA: number; readonly muPontaA: number;
  readonly vnDepoisPrimeiro: number; readonly vnCentroPrimeiro: number; readonly folgaPrimeiro: number; readonly cosLinha: number;
  /** janela fixa em tempo, de t1 a t1 + janela: Σjn, J e as fotos no fim */
  readonly janela: { readonly somaJn: number; readonly J: Vec3; readonly depois: readonly [Foto, Foto]; readonly episodios: number };
  readonly massas: readonly [number, number];
}

export interface OpcoesEpisodio {
  readonly dt: number; readonly contato?: Partial<ConfigContato>; readonly materiais?: TabelaMateriais;
  /** s, padrão 5 ms */ readonly janela?: number; /** s, padrão 2 ms */ readonly janelaDeriva?: number;
  /** teto, s */ readonly teto?: number;
}

export function rodarEpisodio(banc: Bancada, a: string, b: string, semente: number, op: OpcoesEpisodio): Episodio | null {
  const specs = [banc.spec(a), banc.spec(b)] as const;
  const m: Mundo = criarMundo({
    chao: banc.chao, beys: specs, semente, materiais: op.materiais ?? banc.materiais, arena: banc.arena, dt: op.dt,
    ...(op.contato ? { contato: op.contato } : {}),
  });
  for (const c of comandosDeLancamento(banc, specs, semente)) enfileirar(m, c);
  const dt = m.dt, janela = op.janela ?? 0.005, nDeriva = Math.round((op.janelaDeriva ?? 0.002) / dt);
  const teto = (op.teto ?? 30) / dt;
  const historico: [Foto, Foto][] = [];
  const porRamo: Record<Ramo, number> = { espSH: 0, espQuique: 0, penQuique: 0, pen0: 0 };
  let t1 = -1, ticks = 0, somaJn = 0, J: Vec3 = { x: 0, y: 0, z: 0 }, requique = 0, pontosMax = 0, ativos = 0;
  let antes: [Foto, Foto] | null = null, depois: [Foto, Foto] | null = null, deriva: [Vec3, Vec3] | null = null;
  let vn0Primeiro = 0, vnCentroPrimeiro = 0, folgaPrimeiro = 0, cosLinha = 0, eMaterial = 0, vnDepoisPrimeiro = 0, restoA: Vec3 = { x: 0, y: 0, z: 0 },
  jnPontaA = 0, muPontaA = 0, hash = '', acabou = false, derivaEr = 0;
  let jSoma = 0, jJ: Vec3 = { x: 0, y: 0, z: 0 }, jEpisodios = 0, jDepois: [Foto, Foto] | null = null, emEp = false;
  while (m.tick < teto) {
    const [A, B] = m.corpos as [Corpo, Corpo];
    const fotos: [Foto, Foto] = [foto(A), foto(B)];
    historico.push(fotos);
    const fatos = passo(m);
    if (fatos.some((f) => f.tipo === 'saiu' || f.tipo === 'parou')) return null;
    const u = m.ultimoPasso!, par = u.coleta.pares[0];
    let jn = 0, Jt: Vec3 = { x: 0, y: 0, z: 0 }, dominante = -1, re = false, nAtivos = 0;
    const falso = (c: Corpo, f: Foto): Corpo => ({ ...c, p: f.p, v: { x: f.v.x, y: f.v.y - GRAVIDADE * dt, z: f.v.z }, L: f.L, q: f.q });
    if (par) {
      const fa = falso(A, fotos[0]), fb = falso(B, fotos[1]);
      for (let k = par.inicio; k < par.fim; k++) {
        const x = u.impulsos[k]!, c = u.coleta.contatos[k]!;
        jn += x; Jt = add(Jt, scale(c.normal, x));
        if (x <= 0) continue;
        nAtivos++;
        const p = preparar({ ...c, a: c.a === A ? fa : fb, b: c.b === A ? fa : fb }, dt);
        const vn0 = dot(velocidadeRelativa(p), c.normal);
        const ramo: Ramo = c.profundidade < 0 ? (p.alvo > 0 ? 'espQuique' : 'espSH') : p.alvo > 0 ? 'penQuique' : 'pen0';
        if (!acabou) porRamo[ramo] += x;
        if (vn0 < -0.05) re = true;
        if (dominante < 0 || x > u.impulsos[dominante]!) {
          dominante = k;
          if (t1 < 0) {
            vn0Primeiro = vn0; folgaPrimeiro = c.profundidade;
            vnCentroPrimeiro = dot(sub(fa.v, fb.v), c.normal);
            const d = sub(fa.p, fb.p), nh = Math.hypot(c.normal.x, c.normal.z), dh = Math.hypot(d.x, d.z);
            cosLinha = (c.normal.x * d.x + c.normal.z * d.z) / (nh * dh);
            eMaterial = c.escoamento !== undefined && -vn0 > c.escoamento ? c.restituicao * Math.sqrt(Math.sqrt(c.escoamento / -vn0)) : c.restituicao;
          }
        }
      }
    }
    if (jn > 0 && t1 < 0) {
      // vn no mesmo ponto depois do passo (v e L de agora, p e q de antes): o solver pôs −e·vn0?
      const c = u.coleta.contatos[dominante]!, pa: Corpo = { ...A, p: fotos[0].p, q: fotos[0].q }, pb: Corpo = { ...B, p: fotos[1].p, q: fotos[1].q };
      vnDepoisPrimeiro = dot(velocidadeRelativa(preparar({ ...c, a: c.a === A ? pa : pb, b: c.b === A ? pa : pb }, dt)), c.normal);
      // resto de Δp de P no tick do choque: sem o bey × bey, o normal da ponta e o peso, sobra o atrito do chão
      // (todos os contatos de P com o chão: ponta e contorno; jnPontaA e muPontaA somam jn e μ·jn deles)
      restoA = add(sub(scale(sub(A.v, fotos[0].v), A.spec.massa), scale(Jt, c.a === A ? 1 : -1)), { x: 0, y: A.spec.massa * GRAVIDADE * dt, z: 0 });
      u.coleta.contatos.forEach((kp, i) => {
        if (kp.a !== A || kp.b !== null) return;
        const x = u.impulsos[i]!; jnPontaA += x; muPontaA += kp.atrito * x; restoA = sub(restoA, scale(kp.normal, x));
      });
      t1 = (m.tick - 1) * dt; antes = fotos;
      const h0 = historico[Math.max(0, historico.length - 1 - nDeriva)]!, nT = Math.min(nDeriva, historico.length - 1) * dt;
      deriva = [scale(sub(fotos[0].v, h0[0].v), 1 / nT), scale(sub(fotos[1].v, h0[1].v), 1 / nT)];
      derivaEr = (fotos[0].Er + fotos[1].Er - h0[0].Er - h0[1].Er) / nT;
    }
    if (t1 < 0) continue;
    const tAgora = (m.tick - 1) * dt;
    if (tAgora < t1 + janela - dt / 2) {
      jSoma += jn; jJ = add(jJ, Jt);
      if (jn > 0 && !emEp) jEpisodios++;
      emEp = jn > 0; jDepois = [foto(A), foto(B)];
    }
    if (!acabou) {
      if (jn > 0) {
        ticks++; somaJn += jn; J = add(J, Jt); if (re) requique++; ativos += nAtivos;
        pontosMax = Math.max(pontosMax, par ? par.fim - par.inicio : 0);
        depois = [foto(A), foto(B)]; hash = hashMundo(m);
      } else acabou = true;
    }
    if (acabou && tAgora >= t1 + janela - dt / 2) break;
  }
  if (t1 < 0 || !antes || !depois || !deriva || !jDepois) return null;
  const nMedia = scale(J, 1 / len(J));
  return {
    t1, ticks, hash, somaJn, J, nMedia, porRamo, requique, pontosMax, ativosMedio: ativos / ticks, antes, depois, deriva, derivaEr,
    restoA, jnPontaA, muPontaA, vn0Primeiro, vnDepoisPrimeiro, vnCentroPrimeiro, folgaPrimeiro, cosLinha, eMaterial,
    janela: { somaJn: jSoma, J: jJ, depois: jDepois, episodios: jEpisodios },
    massas: [specs[0].massa, specs[1].massa],
  };
}
