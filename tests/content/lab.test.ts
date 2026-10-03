// claude---(arena-lab)
// O estádio de laboratório: rota, esquema e compilação (raio de fora da parede, saídas = aberturas).
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarEstadioLab } from '../../src/content/compilar-lab.ts';
import { esquemaEstadioLab } from '../../src/content/esquema-lab.ts';
import type { EstadioLab } from '../../src/content/tipos-lab.ts';

const grau = Math.PI / 180;

describe('estádio de laboratório (content)', () => {
  it('data/estadios/lab-padrao.ts carrega pela rota própria, sem erro, e o BB-10 continua lá', async () => {
    const dados = await carregarDadosNode();
    expect(dados.erros).toEqual([]);
    expect(dados.laboratorios.has('lab-padrao')).toBe(true);
    expect(dados.estadios.has('bb10')).toBe(true);
    expect(dados.estadios.has('lab-padrao')).toBe(false);
  });

  it('compila: raio de fora na face de fora da parede, saídas nas aberturas, blocos mais altos', async () => {
    const dados = await carregarDadosNode();
    const { parametros, arena } = compilarEstadioLab(dados.laboratorios.get('lab-padrao')!, {});
    const w = parametros.parede!;
    expect(parametros.perfil.raioPiso).toBeCloseTo(0.3, 12);
    expect(w.sen).toBe(1);
    expect(w.cos).toBe(0);
    expect(arena.raioFora).toBeCloseTo(0.3 + 0.02, 12); // face vertical: topo em 300 mm, mais a espessura
    expect(w.externo).toBe(arena.raioFora);
    expect(arena.saidas.map((s) => s.angulo / grau)).toEqual([60, 180, 300].map((a) => expect.closeTo(a, 9)));
    expect(arena.saidas.every((s) => Math.abs(s.largura - 16 * grau) < 1e-12)).toBe(true);
    expect(w.segmentos.filter((s) => s.altura === 0.045)).toHaveLength(3);
    expect(w.segmentos.filter((s) => Math.abs(s.altura - 0.07) < 1e-12)).toHaveLength(6);
    // cada segmento da base vai de uma abertura à seguinte: 120° − 16°
    const base = w.segmentos[0]!.setor!;
    expect(Math.acos(base.cosMeia) * 2 / grau).toBeCloseTo(104, 9);
    expect(parametros.cristas[0]!.entalhes).toHaveLength(1);
  });

  it('o tuning muda a faixa (chave estadios.<id>.<campo>) e a face inclinada empurra o raio de fora', async () => {
    const dados = await carregarDadosNode();
    const e = dados.laboratorios.get('lab-padrao')!;
    const inclinada: EstadioLab = { ...e, parede: { ...e.parede!, inclinacao: { min: 60 * grau, max: 60 * grau, fonte: e.parede!.inclinacao.fonte } } };
    const { arena } = compilarEstadioLab(inclinada, { 'estadios.lab-padrao.parede.espessura': 0.015 });
    expect(arena.raioFora).toBeCloseTo(0.3 + 0.07 / Math.tan(60 * grau) + 0.015, 12); // o bloco (70 mm) é o mais alto
  });

  it('o esquema recusa bloco mais baixo que a parede, bloco numa abertura, disco menor que a concordância e crista fora do piso', async () => {
    const dados = await carregarDadosNode();
    const e = dados.laboratorios.get('lab-padrao')!;
    const mm = (x: number) => ({ si: x / 1000, fonte: { tipo: 'medicao' as const, ref: 'teste' } });
    const blocoBaixo = { ...e, parede: { ...e.parede!, blocos: { ...e.parede!.blocos!, altura: mm(30) } } };
    const discoPequeno = { ...e, perfil: { tipo: 'disco' as const, raioDisco: mm(4), inclinacao: mm(0.05), concordancia: mm(10) } };
    const cristaFora = { ...e, cristas: [{ ...e.cristas![0]!, raio: mm(298) }] };
    // claude---(arena-lab) bloco centrado numa abertura (60°) e bloco encostando nela (a 12°: 18°/2 + 10°/2 = 14° > 12°)
    const grauV = (g: number) => ({ si: g * grau, fonte: { tipo: 'medicao' as const, ref: 'teste' } });
    const blocoNaAbertura = { ...e, parede: { ...e.parede!, blocos: { ...e.parede!.blocos!, fase: grauV(60) } } };
    const blocoEncostado = { ...e, parede: { ...e.parede!, blocos: { ...e.parede!.blocos!, fase: grauV(48) } } };
    for (const ruim of [blocoBaixo, blocoNaAbertura, blocoEncostado, discoPequeno, cristaFora]) expect(esquemaEstadioLab.safeParse(ruim).success).toBe(false);
    expect(esquemaEstadioLab.safeParse(e).success).toBe(true);
  });
});
