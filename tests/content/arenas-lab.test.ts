// claude---(arenas-codex)
import { beforeAll, describe, expect, it } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarEstadioLab } from '../../src/content/compilar-lab.ts';
import { resolver } from '../../src/content/carregar.ts';
import type { Dados } from '../../src/content/carregar.ts';

const arenas = [
  { id: 'lab-ataque', perfil: 'disco', raio: 220, cristas: 1, entalhes: 0, saidas: 3, blocos: 0 },
  { id: 'lab-stamina', perfil: 'tigela', raio: 165, cristas: 0, entalhes: 0, saidas: 0, blocos: 0 },
  { id: 'lab-crista-dupla', perfil: 'disco', raio: 190, cristas: 2, entalhes: 1, saidas: 3, blocos: 0 },
  { id: 'lab-blocos', perfil: 'disco', raio: 180, cristas: 1, entalhes: 1, saidas: 6, blocos: 6 },
  { id: 'lab-compacta', perfil: 'tigela', raio: 115, cristas: 0, entalhes: 0, saidas: 3, blocos: 0 },
] as const;
let dados: Dados;
beforeAll(async () => { dados = await carregarDadosNode(); });

describe('variedade de arenas de laboratório', () => {
  it('carrega todos os dados sem erro', () => { expect(dados.erros).toEqual([]); });

  it.each(arenas)('$id: descoberta automática e geometria distinta', (caso) => {
    const e = dados.laboratorios.get(caso.id);
    expect(e).toBeDefined();
    expect(dados.estadios.has(caso.id)).toBe(false);
    if (!e) throw new Error(`arena ausente: ${caso.id}`);
    const { parametros: p, arena } = compilarEstadioLab(e, dados.tuning);
    expect(e.perfil.tipo).toBe(caso.perfil);
    expect(p.perfil.raioPiso).toBeCloseTo(caso.raio / 1000, 12);
    expect(p.cristas).toHaveLength(caso.cristas);
    expect(p.cristas.reduce((n, c) => n + c.entalhes.length, 0)).toBe(caso.entalhes);
    expect(arena.saidas).toHaveLength(caso.saidas);
    const w = p.parede!;
    expect(w.segmentos).toHaveLength((caso.saidas || 1) + caso.blocos);
    const topo = Math.max(...w.segmentos.map((s) => s.altura));
    const espessura = resolver(e.parede!.espessura, `estadios.${e.id}.parede.espessura`, dados.tuning);
    // Face inclinada: conta o topo do segmento mais alto, incluindo os blocos.
    const limite = p.perfil.raioPiso + topo * w.cos / w.sen + espessura;
    expect(arena.raioFora).toBeCloseTo(limite, 12);
    expect(arena.raioFora).toBeGreaterThanOrEqual(limite);
    expect(w.externo).toBe(arena.raioFora);
    const padrao = compilarEstadioLab(dados.laboratorios.get('lab-padrao')!, dados.tuning);
    expect(arena.contato).toEqual(padrao.arena.contato);
    expect(w.contato).toEqual(padrao.parametros.parede!.contato);
  });

  it('stamina tem parede inteira e nenhum setor de saída', () => {
    const l = compilarEstadioLab(dados.laboratorios.get('lab-stamina')!, dados.tuning);
    expect(l.arena.saidas).toEqual([]);
    expect(l.parametros.parede!.segmentos[0]!.setor).toBeNull();
  });
});
