// claude---(manifold)
// Os contatos de um passo, na ordem do laço: para cada corpo a ponta e depois o contorno no chão; depois
// bey × bey, par a par. Com o manifold desligado são as mesmas chamadas, na mesma ordem, do mundo.ts de
// antes (um ponto por par). Ligado, o contorno no chão e cada par de beys dão até cfg.maxPontos pontos,
// e cada grupo de pontos tem uma chave (para o warm start): bey × bey i·n + j (i < j), roda do corpo i n² + i.

import type { Material } from './bey-spec.ts';
import type { Chao } from './chao.ts';
import type { Arena } from './arena.ts';
import type { Corpo } from './corpo.ts';
import type { ContatoImpulso } from './impulsos.ts';
import type { TabelaMateriais } from './materiais.ts';
import { parDe } from './materiais.ts';
import type { ConfigContato } from './manifold.ts';
import type { Grupo } from './warm-start.ts';
import { contatoDaPonta, contatoDoContorno } from './contato-chao.ts';
import { contatoRodaChao } from './contato-roda-chao.ts';
import type { ContatoRoda } from './contato-roda-chao.ts';
import { contatoEntreBeys } from './contato-beys.ts';
import type { ContatoBeys } from './contato-beys.ts';
import { contatosRodaChao } from './manifold-roda.ts';
import { contatosEntreBeys } from './manifold-beys.ts';
// claude---(fatos-contato) rótulo de cada contato (par e materiais), no índice dele, para o fato 'contato'
import { materialDaPonta } from './fatos-contato.ts';
import type { RotuloContato } from './fatos-contato.ts';
// claude---(arena-lab) parede analítica do estádio de laboratório (só existe num chão criado por chao-lab.ts)
import { paredeDoChao } from './chao-lab.ts';
import { contatosParede } from './contato-parede.ts';
import { SEM_ARCADE, type RegrasArcade } from './arcade.ts';
import { limitarChoque, tracionarPonta } from './arcade-contatos.ts'; // claude---(arcade-choque) claude---(arcade-feel)
import { fatoresDe, type EstadoGolpes } from './arcade-golpes.ts'; // claude---(controles-manuais)
import { naMadeira, naMesa, type PosRodada } from './mesa.ts'; // claude---(pos-rodada)

export interface ParDoPasso extends Grupo {
  readonly i: number;
  readonly j: number;
  /** materiais de cada ponto do par, na ordem dos contatos */
  readonly materiais: readonly (readonly [Material, Material])[];
}

export interface ContatosDoPasso {
  readonly contatos: ContatoImpulso[];
  /** índice do contato da ponta de cada corpo */
  readonly indicePonta: Map<Corpo, number>;
  /** corpos com o contorno no chão */
  readonly tocaRoda: Set<Corpo>;
  readonly pares: ParDoPasso[];
  /** grupos com warm start: contorno no chão e bey × bey (a ponta fica de fora: o portão do 1A é bit a bit) */
  readonly grupos: Grupo[];
  /** contatos para a correção na posição: no bey × bey, só o ponto mais fundo de cada par (senão corrige n vezes) */
  readonly corrigir: ContatoImpulso[];
  /** rótulo de cada contato no índice dele (só quando o fato 'contato' sai neste tick; um por ponto) */
  readonly rotulos: RotuloContato[];
}

export interface CenaDoPasso {
  readonly corpos: readonly Corpo[];
  readonly chao: Chao;
  readonly materiais: TabelaMateriais;
  readonly arena: Arena | null;
  readonly contato: ConfigContato;
  readonly arcade?: RegrasArcade; // claude---(arcade-choque) ausente = sem regras
  readonly posRodada?: PosRodada | null; // claude---(pos-rodada) com a mesa, o par da madeira fora do estádio
  /** claude---(controles-manuais) a janela dos golpes (o atrito da ponta) e o tick dela; ausente = sem golpes */
  readonly estadoArcade?: { readonly golpes: EstadoGolpes; readonly choqueFeito?: readonly number[] }; // claude---(teto-primeiro-choque) choqueFeito
  readonly tick?: number;
}

export function coletarContatos(m: CenaDoPasso, ativos: readonly Corpo[], dt: number, emitir = false): ContatosDoPasso {
  const multi = m.contato.manifold;
  const contatos: ContatoImpulso[] = [];
  const indicePonta = new Map<Corpo, number>();
  const tocaRoda = new Set<Corpo>();
  const grupos: Grupo[] = [];
  const rotulos: RotuloContato[] = [];
  const n = m.corpos.length;
  const parede = paredeDoChao(m.chao); // claude---(arena-lab) null no BB-10: nada muda
  for (const c of ativos) {
    const mesa = m.posRodada?.mesa; // claude---(pos-rodada)
    const k = contatoDaPonta(c, m.chao);
    const ponta = k && mesa && naMesa(mesa, k.ponto.x, k.ponto.z) ? naMadeira(k, mesa.contato[materialDaPonta(c)]) : k;
    if (ponta) {
      indicePonta.set(c, contatos.push(tracionarPonta(ponta, m.arcade ?? SEM_ARCADE, m.estadoArcade?.golpes.usou ? fatoresDe(m.estadoArcade.golpes, m.corpos.indexOf(c), m.tick ?? 0).atrito : 1)) - 1); // claude---(arcade-feel) sem regra, o mesmo claude---(controles-manuais) o atrito do golpe
      if (emitir) rotulos[contatos.length - 1] = { par: 'ponta-chao', materiais: [materialDaPonta(c), 'plastico'] };
    }
    let rodas: ContatoRoda[];
    if (multi) rodas = contatosRodaChao(c, m.chao, m.contato);
    else { const r = contatoRodaChao(c, m.chao); rodas = r ? [r] : []; }
    if (rodas.length) tocaRoda.add(c);
    const inicio = contatos.length;
    // claude---(arena-contato) sem arena (testes), o par do material com plástico
    for (const roda of rodas) {
      const madeira = mesa && naMesa(mesa, roda.ponto.x, roda.ponto.z) ? mesa.contato[roda.material] : undefined; // claude---(pos-rodada)
      contatos.push(contatoDoContorno(c, roda, madeira ?? m.arena?.contato[roda.material] ?? parDe(m.materiais, roda.material, 'plastico')));
      if (emitir) rotulos[contatos.length - 1] = { par: 'roda-chao', materiais: [roda.material, 'plastico'] };
    }
    marcarParMacio(contatos, inicio); // claude---(f2b-ligar)
    if (rodas.length) grupos.push({ chave: n * n + m.corpos.indexOf(c), inicio, fim: contatos.length });
    // claude---(arena-lab) contorno × parede: grupo próprio (chave n² + n + i), com o μ e o e da parede
    if (parede) {
      const ini = contatos.length;
      for (const k of contatosParede(c, parede, m.contato, dt)) {
        contatos.push(contatoDoContorno(c, k, parede.contato[k.material]));
        if (emitir) rotulos[contatos.length - 1] = { par: 'roda-chao', materiais: [k.material, 'plastico'] };
        if (k.profundidade > 0) tocaRoda.add(c);
      }
      if (contatos.length > ini) grupos.push({ chave: n * n + n + m.corpos.indexOf(c), inicio: ini, fim: contatos.length });
    }
  }
  // claude---(sim-beys) bey × bey, depois dos contatos com o chão
  const pares: ParDoPasso[] = [];
  const corrigir = multi ? contatos.slice() : contatos;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const a = m.corpos[i] as Corpo, b = m.corpos[j] as Corpo;
      if (!a.ativo || !b.ativo) continue;
      let pontos: ContatoBeys[];
      if (multi) pontos = contatosEntreBeys(a, b, m.materiais, dt, m.contato);
      else { const k = contatoEntreBeys(a, b, m.materiais, dt); pontos = k ? [k] : []; }
      if (!pontos.length) continue;
      const inicio = contatos.length;
      for (const p of pontos) {
        contatos.push(p.contato);
        if (emitir) rotulos[contatos.length - 1] = { par: 'bey-bey', materiais: p.materiais };
      }
      marcarParMacio(contatos, inicio); // claude---(f2b-ligar)
      const g = m.estadoArcade?.golpes; // claude---(golpes-patch) a estocada da Investida passa do teto (o maior dos dois lados)
      const tetoGolpe = g?.usou ? Math.max(fatoresDe(g, i, m.tick ?? 0).teto, fatoresDe(g, j, m.tick ?? 0).teto) : 1;
      limitarChoque(contatos, inicio, m.arcade ?? SEM_ARCADE, dt, tetoGolpe, m.estadoArcade?.choqueFeito?.includes(i * n + j)); // claude---(arcade-choque) sem regras, não faz nada claude---(teto-primeiro-choque) o par já teve o 1º choque
      const par = { chave: i * n + j, i, j, inicio, fim: contatos.length, materiais: pontos.map((p) => p.materiais) };
      pares.push(par);
      grupos.push(par);
      if (multi) corrigir.push(pontos.reduce((x, y) => (y.contato.profundidade > x.contato.profundidade ? y : x)).contato);
    }
  }
  return { contatos, indicePonta, tocaRoda, pares, grupos, corrigir, rotulos };
}

// claude---(f2b-ligar) par com algum ponto macio: todos os pontos dele levam parMacio (sem quique especulativo, preparar.ts)
function marcarParMacio(contatos: ContatoImpulso[], inicio: number): void {
  let algum = false;
  for (let i = inicio; i < contatos.length; i++) if ((contatos[i] as ContatoImpulso).macio) algum = true;
  if (!algum) return;
  for (let i = inicio; i < contatos.length; i++) contatos[i] = { ...(contatos[i] as ContatoImpulso), parMacio: true };
}
