// claude---(a2-ganchos)
// Trava de caracterização da trilha a2-ganchos: o hash final de batalhas inteiras (a rodada da tela, que liga a camada arcade, a
// crista que segura e a mesa), com cada toggle das regras de jogo ligado sozinho e todos juntos, 2 sementes, a CPU jogando os 3
// golpes. Os replays gravados só cobrem 2 cenários arcade; esta matriz pega a troca de ordem de um gancho que eles não veem.
// Os valores foram gravados ANTES de mover as regras para fora do sim (TRAVA_GERAR=1 regrava; só com motivo de física).
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import { hashMundo } from '../../src/sim/mundo.ts';
import { compilarArcade, type ArcadeDaBatalha } from '../../src/content/compilar-arcade.ts';

const ARQUIVO = new URL('./trava-ganchos.json', import.meta.url);
const dados = await carregarDadosNode();
const ctx = criarContexto(dados);
// a crista que segura e o parado que segue ligados (o padrão do tuning é desligado): o hash ganha os marcadores −19 e −20, depois do pós-rodada
const ctxCrista = criarContexto({ ...dados, tuning: { ...dados.tuning, 'fisica.cristaSegura': 1, 'fisica.paradoSegue': 1 } });
const P = 'storm-pegasus-105rf', L = 'meteo-l-drago-lw105lf';
const base = compilarArcade(ctx.dados);
const com = (r: Record<string, unknown>): ArcadeDaBatalha => ({ ...base, regras: { ...base.regras, ...r } });
const TRI = { ganho: 0.5, vRef: 1, pressao: 0.3, janela: 0.5, desgaste: 0.2 };
const EQ = { recuo: 1, inclinacao: 1, elastico: 5, tetoElastico: 0.5 };
const IMA = { aceleracao: 6, inicio: 0.4, vReferencia: 1 };
// claude---(opcoes-j) saíram as cenas status1, status2 e v3 (o statusModelo; o v3 já está no padrão), conservar, primeiro e massa, com as regras;
// amort, todos e cristaTodos perderam os campos que saíram (senFolga, statusModelo, conservarEnergia, soPrimeiroChoque, handicapMassa,
// coiceAtributos) e foram regravadas. As outras cenas ficaram com o hash de antes, byte a byte
const TODOS = {
  tetoDevolucao: true, giroParede: true, imaCentro: IMA, triangulo: TRI, equilibrio: EQ, amortecimento: 20, firmeza: 5, atracao: 0.5
};
const CENAS: Record<string, ArcadeDaBatalha> = {
  padrao: base,
  teto: com({ tetoDevolucao: true }), parede: com({ giroParede: true }), ima: com({ imaCentro: IMA }),
  triangulo: com({ triangulo: TRI }), equilibrio: com({ equilibrio: EQ }),
  amort: com({ amortecimento: 20, firmeza: 5 }),
  busca: com({ atracao: 1, buscaPorCorpo: [1.5, 0.5] }),
  fisica: { ...base, regras: { ...base.regras, forcaChoque: null, giroPonta: null, giroPancada: null, danoEscala: null, hp: null, corpos: null } },
  todos: com(TODOS),
};

function rodar(arcade: ArcadeDaBatalha, semente: number, c = ctx, ticks = 3000): string[] {
  const r = novaRodada(c, P, L, semente, arcade, [], undefined, [true, true], true, { investida: true, bloqueio: true, desvio: true, cpu: true });
  const hs: string[] = [];
  for (let t = 1; t <= ticks; t++) { avancar(r, c); if (t % (ticks / 3) === 0) hs.push(hashMundo(r.mundo)); }
  return hs;
}

describe('trava dos ganchos (hash de batalhas inteiras, antes = depois)', () => {
  const obtido: Record<string, string[]> = {};
  for (const [nome, arcade] of Object.entries(CENAS)) for (const s of [1, 2]) obtido[`${nome}/${s}`] = rodar(arcade, s);
  for (
    const [nome, arcade] of [['crista', base], ['cristaTodos', CENAS['todos']!]] as const
  ) for (const s of [1, 2]) obtido[`${nome}/${s}`] = rodar(arcade, s, ctxCrista, 6000);
  if (process.env['TRAVA_GERAR']) writeFileSync(ARQUIVO, JSON.stringify(obtido, null, 1) + '\n');
  const gravado = existsSync(ARQUIVO) ? (JSON.parse(readFileSync(ARQUIVO, 'utf8')) as Record<string, string[]>) : {};
  for (const chave of Object.keys(obtido)) it(`${chave}`, () => expect(obtido[chave]).toEqual(gravado[chave]));
  it('as 12 cenas × 2 sementes estão gravadas, e há cenas que diferem do padrão', () => { // claude---(opcoes-j) eram 18 cenas
    expect(Object.keys(gravado).length).toBe(24);
    expect(new Set(Object.values(gravado).map((h) => h[2])).size).toBeGreaterThan(16); // claude---(opcoes-j) 2/3 da matriz, como os 24 de 36
  });
});
