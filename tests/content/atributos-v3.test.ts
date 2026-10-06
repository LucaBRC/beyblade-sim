// claude---(atributos-v3)
import { describe, expect, it } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { BEYS_DUMP_SOLTAS } from '../pipeline/massas-dump-soltas.ts'; // claude---(leva-dump-soltas)
import { atributosEfetivos, arcadeDaRodada } from '../../src/content/atributos-rodada.ts';
import { brutos, compilarParamsAtributos } from '../../src/content/atributos-arcade.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { apoioV3, multiplicadoresV3 } from '../../src/content/atributos-v3.ts';
import { validarAjuste } from '../../src/content/ajuste-atributos.ts';
import { atributosDaFicha } from '../../src/tools/visao/selecao/atributos.ts';
import { AjusteDoDono, CHAVE_AJUSTE, CHAVE_AJUSTE_V3, PASSO_NOTA } from '../../src/tools/visao/selecao/ajuste.ts';
import { IDS_V2B } from '../ids-v2b.ts'; // claude---(leva-v2-b)
import { IDS_COMBOS_EXTRAS } from '../ids-combos-extras.ts'; // claude---(combos-extras)
import { IDS_METAL_C } from '../ids-metal-c.ts'; // claude---(metal-c)
import { IDS_METAL_D } from '../ids-metal-d.ts'; // claude---(metal-d)
import { IDS_UML_DRAGO } from '../ids-uml-drago.ts'; // claude---(uml-drago)
import { IDS_METAL_B } from '../ids-metal-b.ts'; // claude---(metal-b)
import { IDS_METAL_A } from '../ids-metal-a.ts'; // claude---(metal-a)

const padrao = await carregarDadosNode();
// claude---(j-ajustes) o v3 virou o padrão: `dados` aqui é o modelo antigo (desligado)
const dados = { ...padrao, tuning: { ...padrao.tuning, 'arcade.atributos.modelo': 0 } };
const ligado = { ...dados, tuning: { ...dados.tuning, 'arcade.atributos.modelo': 1 } };
const k = compilarParamsAtributos(ligado)!;
const P = 'storm-pegasus-105rf', L = 'rock-leone-145wb';
const elenco = [...dados.beys.keys()].map((id) => ({ id, ...atributosEfetivos(ligado, id) }));
const nota = (id: string) => elenco.find((x) => x.id === id)!;

describe('v3: notas das peças', () => {
  it('as cinco sanidades nos 74 beys, sem nenhum atributo saturado', () => {
    // claude---(juntar-6) 59 + 7 v2 da leva 8b (66) + 8 v2 da leva 8a (leva-v2-a); claude---(combos-extras) +21
    // claude---(metal-a) +16; claude---(metal-b) +13; claude---(metal-c) +22; claude---(metal-d) +8; claude---(uml-drago) +3
    expect(elenco).toHaveLength(53 + BEYS_DUMP_SOLTAS.length + IDS_V2B.length + 8 + IDS_COMBOS_EXTRAS.length
      + IDS_METAL_A.length + IDS_METAL_B.length + IDS_METAL_C.length + IDS_METAL_D.length + IDS_UML_DRAGO.length);
    expect(nota(P).atk).toBeGreaterThan(nota(L).atk);
    expect(nota(L).def).toBeGreaterThan(nota(P).def);
    // claude---(leva-v2-a) o Hades v2 empata com o v1 (mesmas peças e hR)
    // claude---(metal-b) o Hell Kerbecs BD145EWD (Stamina oficial: a roda e o track do Hades Kerbecs com a ponta EWD) passa a ser o 1º em stamina, 9,09
    // contra 8,98 do Phantom Orion; o Hades Kerbecs (8,90) cai para 3º. O ranking vem da fórmula do v3 sobre as peças, não de dado ajustado
    expect([...elenco].sort((a, b) => b.sta - a.sta).slice(0, 2).map((x) => x.id.replace(/-v2$/, ''))).toEqual(['hell-kerbecs-bd145ewd', 'phantom-orion-b-d']);
    expect(nota('grand-cetus-wd145rs').def).toBeGreaterThan(elenco.reduce((s, x) => s + x.def, 0) / elenco.length);
    expect(elenco.filter((x) => x.atk > 8 && x.def > 8 && x.sta > 8)).toHaveLength(0);
    for (const x of elenco) for (const at of ['atk', 'def', 'sta'] as const) {
      expect(x[at]).toBeGreaterThan(0); expect(x[at]).toBeLessThan(10);
    }
  });

  it('conversão central em 5, extremos manuais válidos e k ajustável sem alterar a nota', () => {
    expect(multiplicadoresV3({ atk: 0, def: 5, sta: 10 }, 0.1)).toEqual({ atk: 0.5, def: 1, sta: 1.5 });
    expect(multiplicadoresV3({ atk: 0, def: 5, sta: 10 }, 0)).toEqual({ atk: 1, def: 1, sta: 1 });
    expect(validarAjuste({ [P]: { atk: { valor: 0 }, sta: { valor: 10 } } }, k).erros).toEqual([]);
    for (const valor of [-1, 11, Infinity, NaN]) expect(validarAjuste({ [P]: { atk: { valor } } }, k).ajuste).toBeNull();
    expect(validarAjuste({ [P]: { atk: { valor: 0 } } }, compilarParamsAtributos(dados)!).ajuste).toBeNull();
    expect(atributosEfetivos({ ...ligado, tuning: { ...ligado.tuning, 'arcade.atributos.notaK': 0.18 } }, P)).toEqual(notaSemId(P));
  });

  it('a ponderação de estágios usa os intervalos 0–600 e inclui a ponta final', () => {
    const p = compilarBey(P, dados).ponta, q = { ...p, forma: 'afiada' as const };
    const a = apoioV3(p), b = apoioV3(q), m = apoioV3({ ...p, troca: { abaixoDe: 150, ponta: q } });
    for (const at of ['A', 'D', 'E'] as const) expect(m[at]).toBeCloseTo(0.75 * a[at] + 0.25 * b[at], 14);
  });

  it('rodada converte após ajuste, preserva ATK e normaliza perda sem SPD, mesmo com os outros toggles', () => {
    const d = { ...ligado, tuning: { ...ligado.tuning, 'arcade.status.modelo': 2, 'arcade.atributos.formulaTipo': 1 } };
    const a = arcadeDaRodada(d, compilarArcade(d), [P], [], { [P]: { atk: { valor: 10 } } }).regras.corpos![0]!;
    const mult = multiplicadoresV3(notaSemId(P), k.notaK);
    expect(a.atk).toBe(1.5); expect(a.def).toBe(mult.def); expect(a.sta).toBe(mult.sta); expect(a.spd).toBe(1);
    expect(a.pas).toBe(brutos(compilarBey(P, d)).vida / k.ancora.sta.mediana / mult.sta);
    expect(atributosDaFicha(d, P)!.linhas[0].valor).toBe(nota(P).atk);
    expect(atributosDaFicha(d, P)!.teto).toBe(10);
  });

  it('trocar o toggle restaura ajustes independentes e a UI edita notas, não multiplicadores', () => {
    let atual = dados;
    const memoria = new Map<string, string>();
    const dono = new AjusteDoDono(() => atual, { getItem: (c) => memoria.get(c) ?? null, setItem: (c, v) => { memoria.set(c, v); } });
    dono.mudar(P, undefined, 'atk', 'mais'); const antigo = dono.atual();
    atual = ligado; expect(dono.atual()).toBeUndefined();
    dono.mudar(P, undefined, 'atk', 'mais');
    expect(dono.atual()![P]!.atk).toEqual({ valor: Math.round((nota(P).atk + PASSO_NOTA) * 100) / 100 });
    expect([...memoria.keys()]).toEqual([CHAVE_AJUSTE, CHAVE_AJUSTE_V3]);
    atual = dados; expect(dono.atual()).toEqual(antigo);
  });
});

function notaSemId(id: string) { const { atk, def, sta } = nota(id); return { atk, def, sta }; }
