// claude---(diag-fins)
// Uma batalha headless pelo caminho da batalha ao vivo (novaRodada + avancar, src/tools/visao/batalha.ts), com o preset
// Arcade de hoje (data/arcade.ts) ou, com `fisica`, a física pura (ARCADE_NEUTRO). O Coletor lê o mundo; nada muda no sim.
import { len } from '../../../core/vec3.ts';
import { atan2 } from '../../../core/trig/index.ts';
import { compilarArcade, ARCADE_NEUTRO } from '../../../content/compilar-arcade.ts';
import { perdaPassiva } from '../../../regras/arcade.ts';
import { giro } from '../../../sim/corpo.ts';
import { DT, inclinacao } from '../../../sim/mundo.ts';
import { avancar, criarContexto, novaRodada, type Contexto } from '../../visao/batalha.ts';
import { type Dados } from '../../../content/carregar.ts';
import { giroDoLancador } from '../../../content/compilar-lancador.ts';
import { compilarEstadioLab } from '../../../content/compilar-lab.ts';
import { compilarMateriais } from '../../../content/compilar-materiais.ts';
import { criarChaoLab } from '../../../sim/chao-lab.ts';
import { valoresDaUrl, variante } from '../../visao/lab/painel.ts';
import { Coletor } from './coletor.ts';
import { IMPACTO_MS, TETO_S, type Causa, type EventoImpacto, type Registro } from './tipos.ts';

export interface OpcoesBatalha { readonly fisica?: boolean; readonly impactoMs?: number; readonly tetoS?: number }

/** O estádio como a batalha ao vivo o monta (visao/estadio-visao.ts): grade (BB-10) ou o laboratório com os sliders no padrão. */
export function contextoDoEstadio(dados: Dados, estadio: string): Contexto {
  if (estadio === 'bb10' || dados.estadios.has(estadio)) return criarContexto(dados, estadio);
  const base = dados.laboratorios.get(estadio);
  if (!base) throw new Error(`estádio '${estadio}' não existe: ${dados.erros.join('; ')}`);
  const lab = compilarEstadioLab(estadio === 'lab-padrao' ? variante(base, valoresDaUrl('')) : base, dados.tuning);
  return {
    dados, chao: criarChaoLab(lab.parametros), materiais: compilarMateriais(dados), arena: lab.arena,
    omegaLancador: giroDoLancador(dados) /* claude---(fonte-unica) */,
  };
}

/** lados: ids do vermelho e do azul (a troca de lados é de quem chama). */
export function rodarBatalha(ctx: Contexto, estadio: string, confronto: string, lados: [string, string], semente: number, op: OpcoesBatalha = {}): Registro {
  const fisica = op.fisica === true, teto = (op.tetoS ?? TETO_S) / DT;
  const r = novaRodada(ctx, lados[0], lados[1], semente, fisica ? ARCADE_NEUTRO : undefined);
  const regras = r.mundo.arcade;
  const col = new Coletor(2, DT, regras.giroPonta, op.impactoMs ?? IMPACTO_MS);
  r.mundo.observador = col;
  while (!r.resultado && r.mundo.tick < teto) avancar(r, ctx);
  col.encerrar();

  const res = r.resultado;
  const parou = r.fatos.find((f) => f.tipo === 'parou'), saiu = r.fatos.find((f) => f.tipo === 'saiu');
  let causa: Causa = 'tempo-limite';
  if (res) causa = res.finalizacao === 'ring-out' ? 'ring-out' : res.finalizacao === 'sleep-out' ? (
    parou?.tipo === 'parou' && parou.motivo === 'tombou' ? 'tombo' : 'sleep-out'
  ) : 'empate';
  const tempo = res ? res.tick * DT : r.mundo.tick * DT;
  const evs: EventoImpacto[] = col.eventos.fechados, ultimo = evs[evs.length - 1];
  const reg: Registro = {
    confronto, estadio, semente, fisica, lados, causa, tempo, vencedor: res?.vencedor ?? null,
    primeiroChoque: evs[0]?.t0 ?? null, cadeia: evs.slice(-3), eventos: evs,
    lado: [0, 1].map((i) => {
      const escala = (fisica ? 1 : compilarArcade(ctx.dados).escalaAr) * perdaPassiva(regras, i), o = col.orc[i]!;
      return { inicial: col.inicial[i]!, final: col.final[i]!, fontes: o, arEconomizado: escala > 0 ? o.ar / escala - o.ar : 0 };
    }),
  };
  if (causa === 'ring-out' && saiu?.tipo === 'saiu') {
    const c = r.mundo.corpos[saiu.corpo]!;
    reg.saida = {
      corpo: saiu.corpo, velocidade: len(c.v), velHoriz: Math.sqrt(c.v.x * c.v.x + c.v.z * c.v.z), J: ultimo?.J ?? 0, desde: ultimo ? tempo - ultimo.t1 : NaN,
      x: c.p.x, z: c.p.z, raio: Math.sqrt(c.p.x * c.p.x + c.p.z * c.p.z), anguloGraus: (atan2(c.p.z, c.p.x) * 180) / Math.PI, saidaIdx: saiu.saida,
    };
  }
  if ((causa === 'tombo' || causa === 'sleep-out') && parou?.tipo === 'parou') {
    const c = r.mundo.corpos[parou.corpo]!, g = Math.abs(giro(c));
    reg.parada = { corpo: parou.corpo, inclinacaoGraus: (inclinacao(c) * 180) / Math.PI, giro: g, giroFracao: g / (col.inicial[parou.corpo] || 1) };
  }
  return reg;
}
