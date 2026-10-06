// claude---(controles-manuais) a Investida em fases (src/game/investida.ts): preparação, estocada, recuperação; mira travada; acertar × errar
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarControles } from '../../src/content/compilar-controles.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { Controles } from '../../src/game/controles.ts';
import { direcaoInvestida } from '../../src/game/golpes.ts';
import { criarControlador } from '../../src/tools/controles/controlador.ts';
import type { CorpoFoto, Foto, ParamsControles } from '../../src/game/controles-tipos.ts';
import type { Comando, ComandoGolpe, ComandoImpulso, Fato } from '../../src/sim/comandos.ts';

const dados = await carregarDadosNode();
const BASE = compilarControles(dados)!;
const P: ParamsControles = { ...BASE, investida: { ...BASE.investida, ligado: 1 } };
const DT = 1 / 2000;
const PREP = Math.round(P.investida.preparacaoS / DT), EST = Math.round(P.investida.duracao / DT);
const REC = Math.round(P.investida.recuperacaoS / DT), REC_ERRO = Math.round(P.investida.recuperacaoErroS / DT);

const corpo = (x: number, z: number, mais: Partial<CorpoFoto> = {}): CorpoFoto => (
  { ativo: true, x, z, vx: 0, vz: 0, giro: 400, massa: 0.04, golpe: null, ...mais }
);
const foto = (a: CorpoFoto, b: CorpoFoto, tick: number): Foto => ({ tick, dt: DT, raioFora: 0.18, corpos: [a, b] });
const golpeDe = (cs: readonly Comando[]): ComandoGolpe[] => cs.filter((c): c is ComandoGolpe => c.tipo === 'golpe');
const choque = (tick: number): Fato => ({ tick, tipo: 'choque', a: 0, b: 1, impulso: 1, materiais: ['metal', 'metal'] });

interface Opcoes { pedeEm?: number; fechaEm?: number; choqueEm?: number; rival?: (t: number) => CorpoFoto }

/** Um sim de mentira: a janela do último ComandoGolpe do lado 0 fica na foto até o `fim` dela (a da estocada, até `fechaEm` se vier antes:
 * o fim da sequência de choque). `choqueEm`: o tick do passo em que o fato de choque nasce (o game o vê no tick seguinte). */
function jogar(c: Controles, ate: number, opcoes: Opcoes = {}) {
  const { pedeEm = 10, fechaEm = Infinity, choqueEm = Infinity, rival = () => corpo(0.1, 0) } = opcoes;
  const cmds: Comando[] = [], fases: (string | null)[] = [];
  let janela: ComandoGolpe | null = null;
  for (let t = 0; t < ate; t++) {
    if (t === pedeEm) c.pedir(0, 'investida');
    const fim = janela ? (janela.ateContato ? Math.min(janela.tick + janela.duracao, fechaEm) : janela.tick + janela.duracao) : 0;
    const aberta = janela !== null && t > janela.tick && t < fim;
    const saida = c.aoTick(foto(corpo(0, 0, { golpe: aberta ? 'investida' : null }), rival(t), t), t === choqueEm + 1 ? [choque(choqueEm)] : []);
    for (const g of golpeDe(saida)) janela = g;
    cmds.push(...saida);
    fases.push(c.ver().fase[0]);
  }
  return { cmds, fases };
}
const novo = (): Controles => { const c = new Controles(P, 1, [false, false]); c.barra[0] = 1; return c; };

describe('as fases da Investida, em ticks', () => {
  it('preparação (0,25 s) sem nada ao sim; a estocada sai no tick certo; a recuperação depois; depois livre', () => {
    const { cmds, fases } = jogar(novo(), 10 + PREP + EST + REC_ERRO + 20);
    expect(fases[9]).toBeNull();
    expect(fases[10]).toBe('preparando');
    expect(fases[10 + PREP - 1]).toBe('preparando');
    expect(fases[10 + PREP]).toBe('investindo');
    expect(fases[10 + PREP + EST - 1]).toBe('investindo');
    expect(fases[10 + PREP + EST]).toBe('recuperando');
    expect(fases[10 + PREP + EST + REC_ERRO - 1]).toBe('recuperando');
    expect(fases[10 + PREP + EST + REC_ERRO]).toBeNull();
    expect(cmds.every((x) => x.tick >= 10 + PREP)).toBe(true); // nada vai ao sim na preparação
    const [est, rec] = golpeDe(cmds);
    expect(est).toMatchObject({ tick: 10 + PREP, duracao: EST, ataque: P.investida.ataque, defesa: 1, ateContato: true, devolve: 0 });
    expect(rec).toMatchObject({ tick: 10 + PREP + EST, duracao: REC_ERRO, ateContato: false, devolve: 0 });
    expect(cmds.filter((x) => x.tipo === 'impulso')).toHaveLength(1);
  });

  it('a mira trava no pedido: o rival muda de lugar na preparação e o impulso segue a direção de antes', () => {
    const antes = corpo(0.1, 0), depois = (t: number) => (t <= 10 ? antes : corpo(0, 0.1));
    const { cmds } = jogar(novo(), 10 + PREP + 2, { rival: depois });
    const J = cmds.find((x) => x.tipo === 'impulso') as ComandoImpulso;
    const [dx, dz] = direcaoInvestida(corpo(0, 0), antes, P.investida);
    expect(J.impulso.x).toBeCloseTo(0.04 * P.investida.impulso * dx, 12);
    expect(J.impulso.z).toBeCloseTo(0, 12); // com a mira solta iria para +z
    expect(dz).toBeCloseTo(0, 12);
  });

  it('ACERTOU: a janela fecha antes do teto (fim da sequência de choque) e a recuperação é a curta, solta e com defesa menor', () => {
    const c = novo();
    const { cmds, fases } = jogar(c, 10 + PREP + 300 + REC + 20, { fechaEm: 10 + PREP + 300 });
    expect(golpeDe(cmds)[1]).toMatchObject(
      { tick: 10 + PREP + 300, duracao: REC, defesa: P.investida.recuperacaoDefesa, atrito: P.investida.recuperacaoAtrito, ataque: 1 }
    );
    expect(c.ver().investidaFim).toMatchObject({ acertou: true });
    expect(fases[10 + PREP + 300 + REC - 1]).toBe('recuperando');
    expect(fases[10 + PREP + 300 + REC]).toBeNull();
  });

  it('ERROU: sem contato até o teto, a recuperação é mais longa e o bey fica mais exposto que depois de acertar', () => {
    const c = novo();
    const rec = golpeDe(jogar(c, 10 + PREP + EST + 5).cmds)[1]!;
    expect(c.ver().investidaFim).toMatchObject({ lado: 0, acertou: false });
    expect(rec.duracao).toBeGreaterThan(REC);
    expect(rec.defesa).toBe(P.investida.recuperacaoErroDefesa);
    expect(rec.defesa).toBeLessThan(P.investida.recuperacaoDefesa);
    expect(rec.atrito).toBeLessThan(1);
  });

  it('um choque durante a estocada conta como acerto mesmo se a sequência durar até o teto; choque na preparação não conta', () => {
    const c1 = novo();
    jogar(c1, 10 + PREP + EST + 5, { choqueEm: 10 + PREP + 100 });
    expect(c1.ver().investidaFim).toMatchObject({ acertou: true });
    const c2 = novo();
    jogar(c2, 10 + PREP + EST + 5, { choqueEm: 10 + PREP - 20 });
    expect(c2.ver().investidaFim).toMatchObject({ acertou: false });
  });

  it('na preparação e na recuperação não sai golpe novo (a barra não gasta); livre, sai de novo', () => {
    const c = novo();
    const f = (t: number) => foto(corpo(0, 0), corpo(0.1, 0), t);
    c.pedir(0, 'investida'); c.aoTick(f(0), []);
    c.barra[0] = 1;
    c.pedir(0, 'investida');
    expect(c.aoTick(f(5), [])).toEqual([]);
    expect(c.ver().recusa).toMatchObject({ motivo: 'golpe em curso' });
    expect(c.barra[0]).toBeGreaterThanOrEqual(1);
    const livre = novo();
    jogar(livre, 10 + PREP + EST + REC_ERRO + 1);
    livre.barra[0] = 1;
    livre.pedir(0, 'investida');
    livre.aoTick(f(10 + PREP + EST + REC_ERRO + 1), []);
    expect(livre.ver().fase[0]).toBe('preparando');
  });

  it('o selo mostra a fase: golpe "investida" já na preparação, com a mira; ao fim da rodada some', () => {
    const c = novo();
    jogar(c, 15);
    expect(c.ver().golpe[0]).toBe('investida');
    expect(c.ver().mira[0]).not.toBeNull();
    c.encerrar();
    expect(c.ver()).toMatchObject({ golpe: [null, null], fase: [null, null] });
  });
});

describe('a CPU de golpes tem toggle próprio', () => {
  const regras = compilarArcade(dados).regras;
  const com = (tuning: Record<string, number>) => ({ ...dados, tuning: { ...dados.tuning, 'controles.investida.ligado': 1, ...tuning } });

  it('sem controles.cpu.ligado a CPU não vem pelo padrão; ?cpu=/tecla Y (explícita) ou o toggle ligam', () => {
    expect(criarControlador(com({}), regras, 1, [false, true], false)!.controles.cpuDo(1)).toBe(false);
    expect(criarControlador(com({}), regras, 1, [false, true], true)!.controles.cpuDo(1)).toBe(true);
    expect(criarControlador(com({ 'controles.cpu.ligado': 1 }), regras, 1, [false, true], false)!.controles.cpuDo(1)).toBe(true);
  });

  it('desligada, a CPU nunca pede golpe; ligada, pede, e é determinística pela semente', () => {
    const rodada = (cpu: boolean, semente: number): Comando[] => {
      const c = new Controles(P, semente, [false, cpu]);
      const cmds: Comando[] = [];
      for (let t = 0; t < 8000; t++) { c.barra[1] = 1; cmds.push(...c.aoTick(foto(corpo(0.1, 0), corpo(0.15, 0), t), [])); }
      return cmds;
    };
    expect(rodada(false, 3)).toEqual([]);
    const a = rodada(true, 3);
    expect(a.length).toBeGreaterThan(0);
    expect(rodada(true, 3)).toEqual(a);
  });
});
