// claude---(contato-duracao)
// Contato bey × bey com duração (ConfigContato.duracao): o par que se toca no tick sai do laço rígido e se resolve em
// round(dt/passo) subpassos, com a geometria refeita a cada um. A força normal é a de Hertz com histerese
// (hunt-crossley.ts) e o atrito, o de Coulomb em bloco do laço (passadaAtrito), limitado pelo impulso normal do
// subpasso. Por quê: o choque real dura ~0,1–0,5 ms; nesse tempo a roda gira e o ponto escorrega pelo flanco do dente.
// O impulso rígido aplica tudo na pose do começo do tick, com a normal do flanco (vn ≈ ω·R·sen φ). Aqui o dente que
// só raspa entrega o impulso que a sobreposição dele dá, e a normal segue a pose.
// Divisão de operadores (Strang/Lie): os subpassos usam cópias dos dois corpos (pose avançada com a velocidade do
// subpasso e a rotação livre exata); no fim, v e L voltam aos corpos e a diferença de posição entre o caminho dos
// subpassos e a reta com a velocidade final (−Σ Δv·t) vira um ajuste somado depois de integrar (ajustarPosicoes).
// Os contatos com o chão continuam no laço do tick, depois disto. Só pontos que penetram (δ > 0): sem especulativo
// (o s/h grampearia a aproximação de forma rígida); a h ~30 µs o dente anda ~0,3 mm por subpasso.
// Fica de fora (registro): o fato 'contato' do par, o teto arcade e o giro arcade da pancada não valem nos subpassos.

import { add, sub, scale, dot } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import type { Material } from './bey-spec.ts';
import type { Corpo } from './corpo.ts';
import type { TabelaMateriais } from './materiais.ts';
import { chavePar } from './materiais.ts';
import type { ConfigContato, ConfigDuracao } from './manifold.ts';
import { contatosEntreBeys } from './manifold-beys.ts';
import type { PontoBeys } from './manifold-beys.ts';
import { aplicar, preparar, velocidadeRelativa } from './preparar.ts';
import type { Preparado } from './preparar.ts';
import { passadaAtrito } from './impulsos.ts';
import { fluxoLivre } from './fluxo-livre.ts';
import { impulsoHunt, molaHunt, rigidezHertz32 } from './hunt-crossley.ts';
import type { Mola } from './hunt-crossley.ts';

const PASSADAS = 4;

/** Um par resolvido nos subpassos: o impulso normal somado (N·s) e os materiais do ponto que mais empurrou. */
export interface ParDuracao {
  readonly chave: number;
  readonly i: number;
  readonly j: number;
  readonly jn: number;
  readonly materiais: readonly [Material, Material];
}

export interface ResultadoDuracao {
  readonly pares: ParDuracao[];
  /** posição a somar depois de integrar, por corpo */
  readonly ajustes: { readonly c: Corpo; readonly d: Vec3 }[];
  /** subpassos com algum ponto penetrando (telemetria) */
  subpassosAtivos: number;
}

/** Os subpassos de todos os pares ativos que se tocam no tick. Muda v e L dos corpos; devolve os pares e os ajustes. */
export function subpassosBeys(corpos: readonly Corpo[], materiais: TabelaMateriais, cfg: ConfigContato, dt: number): ResultadoDuracao {
  const d = cfg.duracao as ConfigDuracao;
  const n = Math.max(1, Math.round(dt / d.passo)), h = dt / n;
  const out: ResultadoDuracao = { pares: [], ajustes: [], subpassosAtivos: 0 };
  const nc = corpos.length;
  for (let i = 0; i < nc; i++) {
    for (let j = i + 1; j < nc; j++) {
      const a = corpos[i] as Corpo, b = corpos[j] as Corpo;
      if (!a.ativo || !b.ativo) continue;
      // varredura do tick inteiro (o CCD da rotação, com a folga especulativa): ninguém perto, nada a fazer
      if (!contatosEntreBeys(a, b, materiais, dt, cfg).length) continue;
      const A: Corpo = { ...a }, B: Corpo = { ...b };
      let jn = 0, maior = 0, mats: readonly [Material, Material] = ['metal', 'metal'];
      for (let s = 0; s < n; s++) {
        const pontos = contatosEntreBeys(A, B, materiais, h, cfg).filter((p) => p.contato.profundidade > 0);
        if (pontos.length) {
          out.subpassosAtivos++;
          const r = resolverSubpasso(pontos, d, h);
          jn += r.jn;
          if (r.maior > maior) { maior = r.maior; mats = r.materiais; }
        }
        avancar(A, h);
        avancar(B, h);
      }
      for (const [c, x] of [[a, A], [b, B]] as const) {
        c.v = x.v;
        c.L = x.L;
        out.ajustes.push({ c, d: sub(sub(x.p, c.p), scale(x.v, dt)) });
      }
      if (jn > 0) out.pares.push({ chave: i * nc + j, i, j, jn, materiais: mats });
    }
  }
  return out;
}

function avancar(c: Corpo, h: number): void {
  c.p = add(c.p, scale(c.v, h));
  c.q = fluxoLivre(c.q, c.L, c.spec.I1, c.spec.I3, h);
}

/** Um subpasso: as molas no começo (linearização), depois PASSADAS de normal + atrito por ponto, em Gauss–Seidel. */
function resolverSubpasso(pontos: readonly PontoBeys[], d: ConfigDuracao, h: number): { jn: number; maior: number; materiais: readonly [Material, Material] } {
  const ps: Preparado[] = [], molas: Mola[] = [];
  for (const pt of pontos) {
    const k = pt.contato, p = preparar(k, h);
    const K = rigidezHertz32(d.modulos[chavePar(pt.materiais[0], pt.materiais[1])], d.raio);
    ps.push(p);
    molas.push(molaHunt(k.profundidade, dot(velocidadeRelativa(p), k.normal), p.mn, K, k.restituicao, k.escoamento, h));
  }
  for (let it = 0; it < PASSADAS; it++) {
    for (let x = 0; x < ps.length; x++) {
      const p = ps[x] as Preparado;
      const novo = impulsoHunt(molas[x] as Mola, p.jn, dot(velocidadeRelativa(p), p.k.normal), p.mn, h);
      aplicar(p, scale(p.k.normal, novo - p.jn));
      p.jn = novo;
      passadaAtrito(p);
    }
  }
  let jn = 0, maior = 0, materiais = (pontos[0] as PontoBeys).materiais;
  ps.forEach((p, x) => {
    jn += p.jn;
    if (p.jn > maior) { maior = p.jn; materiais = (pontos[x] as PontoBeys).materiais; }
  });
  return { jn, maior, materiais };
}

/** A configuração no hash do mundo (só com a duração ligada): passo, raio e os E* na ordem fixa das chaves. */
export function numerosDuracao(d: ConfigDuracao): number[] {
  const chaves = ['metal-metal', 'metal-plastico', 'metal-borracha', 'plastico-plastico', 'plastico-borracha', 'borracha-borracha'] as const;
  return [d.passo, d.raio, ...chaves.map((k) => d.modulos[k])];
}

/** Soma os ajustes de posição (chamar depois de integrar a posição no tick). */
export function ajustarPosicoes(r: ResultadoDuracao): void {
  for (const { c, d } of r.ajustes) if (c.ativo) c.p = add(c.p, d);
}
