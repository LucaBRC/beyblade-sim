// claude---(f2b-ligar)
// O gancho do contatos-passo.ts: num par com algum ponto macio, todo ponto do par leva parMacio (nenhum usa o atalho de
// quique especulativo); par sem ponto macio, nenhum. Cena Pegasus × L-Drago, dentes alinhados (src/tools/diag/f2b/).
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { comMacioLigado } from '../../src/tools/diag/f2b/ligar-macio.ts';
import { criarBancada } from '../../src/tools/bancada/duelo.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { criarMundo, enfileirar, passo } from '../../src/sim/mundo.ts';
import type { TabelaMateriais } from '../../src/sim/materiais.ts';

const dados = await carregarDadosNode();
const banc = criarBancada(comMacioLigado(dados)); // claude---(f2b-ligar) o macio ligado na cena
const padrao = criarBancada(dados);
const P = banc.spec('storm-pegasus-105rf'), L = banc.spec('meteo-l-drago-lw105lf');

function varrer(materiais: TabelaMateriais) {
  let paresMistos = 0, paresMacios = 0, paresRigidos = 0, erradas = 0;
  for (let i = 0; i < 6; i++) {
    const m = criarMundo({ chao: criarChaoPlano(-1), beys: [P, L], semente: 1, materiais });
    const base = { z: 0, inclinacao: 0, velocidade: 0.5, omega: 500, alturaQueda: 1 };
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.026, direcao: 0, fase: (2 * Math.PI * i) / 6 } });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.026, direcao: Math.PI, fase: 0 } });
    for (let t = 0; t < 40; t++) {
      passo(m);
      const { coleta } = m.ultimoPasso!;
      for (const g of coleta.grupos) {
        const ks = coleta.contatos.slice(g.inicio, g.fim), algum = ks.some((k) => k.macio);
        if (algum) paresMacios++; else paresRigidos++;
        if (algum && ks.some((k) => !k.macio)) paresMistos++;
        erradas += ks.filter((k) => (k.parMacio === true) !== algum).length;
      }
    }
  }
  return { paresMistos, paresMacios, paresRigidos, erradas };
}

describe('contatos-passo: marca parMacio por par', () => {
  it('com o macio dos dados: todo ponto de par com ponto macio é marcado, inclusive o metal ao lado', () => {
    const r = varrer(banc.materiais);
    expect(r.paresMistos).toBeGreaterThan(0);
    expect(r.erradas).toBe(0);
  });

  it('com o padrão dos dados (macio desligado): nenhum ponto marcado', () => {
    const r = varrer(padrao.materiais);
    expect(r.paresMacios).toBe(0);
    expect(r.paresRigidos).toBeGreaterThan(0);
    expect(r.erradas).toBe(0);
  });
});
