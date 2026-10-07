// claude---(oficina-logica)
// Oficina de combos (lógica): os beys de fábrica remontados pelas peças dão a mesma spec e os mesmos atributos (bit a bit),
// e combos trocados validam ou recusam com erro legível.
import { beforeAll, describe, expect, it } from 'vitest';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Dados } from '../../src/content/carregar.ts';
import { atributosEfetivos } from '../../src/content/atributos-rodada.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { hRPelaFolga, montarBey, montarCombo } from '../../src/content/oficina-combo.ts'; // claude---(leva-v2-b) montarBey
import { beysDaRoda, rodasDe4D } from '../../src/content/oficina-encaixe.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import type { Bey } from '../../src/content/tipos.ts'; // claude---(testes-invariantes)

const raiz = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
let dados: Dados;
beforeAll(async () => {
  dados = await carregarDadosNode(raiz);
  expect(dados.erros).toEqual([]);
}, 60_000); // claude---(juntar-6) carregar todos os beys sob a carga do portao passa dos 10 s

describe('oficina: os beys de fábrica remontados pelas peças', () => {
  // claude---(testes-invariantes) variante = bey cujas 5 peças são as de outro bey de fábrica (as v2 da leva 8b, o B e o C do Assault): só o glb pintado
  // muda. O `montarBey` acha o bey de fábrica idêntico por ordem de id, então o combo das peças devolve o primeiro; a variante fica fora do laço bit a bit
  // (a spec sairia com o id e o nome dele, não com os da variante). Quem é variante vem dos dados, não de uma lista de ids por leva
  const dono = (b: Bey): string => (montarBey(dados, b.pecas) as { bey: { id: string } }).bey.id;
  const semV2 = () => [...dados.beys.values()].filter((b) => dono(b) === b.id);
  it('combo de peças repetido só nas variantes: o id é o do bey de fábrica mais um sufixo, com as mesmas peças e o mesmo sentido, e a Oficina o monta', () => {
    const variantes = [...dados.beys.values()].filter((b) => dono(b) !== b.id);
    for (const v of variantes) {
      const um = dados.beys.get(dono(v))!;
      expect(v.id.startsWith(`${um.id}-`), `${v.id} repete as peças de ${um.id} sem ser variante dele`).toBe(true);
      expect(v.pecas, v.id).toEqual(um.pecas);
      expect(v.sentido, v.id).toBe(um.sentido);
      expect(montarCombo(dados, v.pecas).ok, v.id).toBe(true);
    }
    expect(variantes.length).toBeLessThan(dados.beys.size / 2); // a maioria dos beys tem combo próprio
  });

  it('spec e atributos idênticos, bit a bit, em todo modo de todo bey', () => {
    let casos = 0;
    for (const bey of semV2()) {
      for (const modo of bey.modos?.map((m) => m.id) ?? [undefined]) {
        const r = montarCombo(dados, bey.pecas, modo === undefined ? {} : { modo });
        expect(r.ok, `${bey.id} ${modo}: ${r.ok ? '' : r.erros.join('; ')}`).toBe(true);
        if (!r.ok) continue;
        expect(r.avisos, `${bey.id} ${modo}`).toEqual([]); // claude---(oficina-sem-hybrid) sem filtro: a Oficina não avisa mais do par Hybrid
        expect(r.spec, `${bey.id} ${modo}`).toStrictEqual(compilarBey(bey.id, dados, modo));
        expect(r.atributos, `${bey.id} ${modo}`).toStrictEqual(atributosEfetivos(dados, bey.id, modo));
        expect(r.bey.sentido).toBe(bey.sentido);
        casos++;
      }
    }
    expect(casos).toBeGreaterThanOrEqual(semV2().length); // claude---(testes-invariantes) ao menos um caso por bey de fábrica
  });

  it('com outro id e sem ser o bey de fábrica, o hR e os modos vêm do doador e a spec só muda no id e no nome', () => {
    for (const bey of semV2()) {
      const r = montarCombo(dados, bey.pecas, { id: 'outro', nome: 'Outro' });
      expect(r.ok, bey.id).toBe(true);
      if (!r.ok) continue;
      expect(r.spec, bey.id).toStrictEqual({ ...compilarBey(bey.id, dados), id: 'outro', nome: 'Outro' });
    }
  });

  it('todo bey com a mesma roda gira para o mesmo lado (o sentido do combo vem da roda)', () => {
    for (const b of dados.beys.values()) {
      for (const outro of beysDaRoda(dados, b.pecas.metalWheel)) expect(outro.sentido, `${b.id} × ${outro.id}`).toBe(b.sentido);
    }
  });

  // claude---(testes-invariantes) a amostra são os beys cujo hR veio de um STL do dono (`fonte.tipo === 'stl'`), fora as variantes: o hR dos outros vem deste
  // mesmo estimador (circular) ou da medida do designer. aproximação: trava de regressão, não critério físico. Medido em 06-10-2026 sobre os 30 beys de STL:
  // mediana 0,615 mm e máximo 3,095 mm; a mediana tolerada é 0,65 (a de antes era 0,6 sobre uma lista de 56 beys por leva, com uns 26 de hR estimado, que
  // achatavam a mediana em 0,45). Acusa um viés do estimador de cerca de +0,45 ou −0,05 mm; o máximo 3,5 mm acusa o resto
  it('o hR estimado pela folga ponta × track erra, nos beys com track e hR de STL, uma mediana < 0,65 mm e no máximo 3,5 mm', () => {
    const erros = semV2().filter((b) => b.pecas.track !== undefined && b.alturaDaRoda.fonte.tipo === 'stl')
      .map((b) => Math.abs(hRPelaFolga(dados, b.pecas) - compilarBey(b.id, dados).roda.alturaBase) * 1000).sort((a, b) => a - b);
    expect(erros.length).toBeGreaterThanOrEqual(20); // o estimador se prova nos beys com medida de STL (hoje 30)
    expect(erros[Math.floor(erros.length / 2)]!).toBeLessThan(0.65); // medido 0,615 em 06-10-2026
    expect(erros.at(-1)!).toBeLessThan(3.5);
  });

  it('as rodas 4D de fábrica são as das 5 pontas de fundo 4D', () => {
    expect([...rodasDe4D(dados)].sort()).toEqual(['cosmic', 'diablo', 'l-drago-destroy', 'phantom', 'variares-frame']);
  });
});

describe('oficina: cinco combos trocados', () => {
  const comum = { face: 'pegasus', clearWheel: 'pegasus', metalWheel: 'storm' };

  // claude---(testes-invariantes) o combo é derivado dos dados: o Storm Pegasus no track 105 com a primeira ponta (por id) que nenhum bey de fábrica usa
  // nesse combo, que a Oficina aceita, de forma diferente da RF e com o hR estimado plausível (12 a 18 mm). Uma leva que lance um combo desses só muda
  // qual ponta é escolhida
  const mesmoCombo = (b: Bey, tip: string): boolean => (Object.entries({ ...comum, track: '105', tip }) as [keyof Bey['pecas'], string][])
    .every(([k, v]) => b.pecas[k] === v);
  const comboInedito = () => [...dados.tips.keys()].sort().map((tip) => ({ tip, r: montarCombo(dados, { ...comum, track: '105', tip }) }))
    .find(({ tip, r }) => r.ok && !([...dados.beys.values()].some((b) => mesmoCombo(b, tip)))
      && r.spec.ponta.forma !== compilarBey('storm-pegasus-105rf', dados).ponta.forma
      && /alturaDaRoda estimada/.test(r.avisos.join()) && r.resumo.alturaDaRoda > 0.012 && r.resumo.alturaDaRoda < 0.018);

  it('1. Storm com track 105 e uma ponta que nenhum bey usa nele: aceita, hR estimado, massa pelas peças', () => {
    const escolhido = comboInedito();
    expect(escolhido, 'nenhuma ponta de dados.tips fecha um combo inédito com o Storm Pegasus no track 105: escolha outro combo base').toBeDefined();
    const { tip, r } = escolhido!;
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const massa = dados.faces.get('pegasus')!.massa.si + dados.clearWheels.get('pegasus')!.massa.si
      + dados.metalWheels.get('storm')!.massa.si + dados.tracks.get('105')!.massa.si + dados.tips.get(tip)!.massa.si;
    expect(r.resumo.massa).toBeCloseTo(massa, 12);
    expect(r.spec.ponta.forma).not.toBe(compilarBey('storm-pegasus-105rf', dados).ponta.forma);
    expect(r.resumo.alturaDaRoda).toBeGreaterThan(0.012);
    expect(r.resumo.alturaDaRoda).toBeLessThan(0.018);
    expect(r.resumo.alturaTotal).toBeGreaterThan(r.resumo.alturaDaRoda);
    expect(r.avisos.join()).toMatch(/alturaDaRoda estimada/);
    expect(r.atributos.atk).toBeGreaterThan(0);
  });

  it('2. face do Libra e clear wheel do Lyre numa Rock com track 145 e ponta WB: aceita, sentido da Rock', () => {
    const r = montarCombo(dados, { face: 'libra', clearWheel: 'lyre', metalWheel: 'rock', track: '145', tip: 'wb' });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.spec.sentido).toBe(dados.beys.get('rock-leone-145wb')!.sentido === 'direita' ? 1 : -1);
    expect(r.avisos).toEqual([]); // fundo e roda de fábrica (Rock Leone): hR do STL
    expect(r.resumo.alturaDaRoda).toBe(compilarBey('rock-leone-145wb', dados).roda.alturaBase);
  });

  it('3. fundo 4D (X:D) com track por cima: recusa, dizendo qual peça sai', () => {
    const r = montarCombo(dados, { ...comum, track: '105', tip: 'x-d' });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.erros).toEqual([expect.stringMatching(/^track: a ponta 'x-d' é um fundo 4D \(inclui o track\): tire o track/)]);
  });

  it('4. ponta comum (RF) sem track, e ids que não existem ou de outra categoria: recusa, todos os erros juntos', () => {
    const sem = montarCombo(dados, { ...comum, tip: 'rf' });
    expect(sem.ok).toBe(false);
    if (!sem.ok) expect(sem.erros).toEqual([expect.stringMatching(/^track: sem track, a ponta 'rf' precisa ser um fundo 4D/)]);
    const ruim = montarCombo(dados, { face: 'nao-existe', clearWheel: 'pegasus', metalWheel: 'rf', track: '105', tip: 'storm' });
    expect(ruim.ok).toBe(false);
    if (!ruim.ok) expect(ruim.erros).toEqual([
      "face: peça 'nao-existe' não existe", "metal wheel: peça 'rf' não existe", "ponta: peça 'storm' não existe",
    ]);
  });

  it('5. roda 4D de cubo fechado (L-Drago Destroy) com outra clear wheel: recusa, e com a dele e a ponta F:S, aceita', () => {
    const f = dados.beys.get('l-drago-destroy-f-s')!;
    const r = montarCombo(dados, { ...f.pecas, clearWheel: 'pegasus-iii' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.erros.join(' ')).toMatch(/L-Drago Destroy F:S, que não mistura/); // claude---(oficina-regras) a regra 3 recusa antes do cubo fechado
    // claude---(oficina-regras) regra 3 do dono: o L-Drago não mistura nem a face; o bey pronto monta
    const face = montarCombo(dados, { ...f.pecas, face: 'pegasus-iii' });
    expect(face.ok).toBe(false);
    if (!face.ok) expect(face.erros.join('\n')).toMatch(/não mistura/);
    const pronto = montarCombo(dados, f.pecas);
    expect(pronto.ok, pronto.ok ? '' : pronto.erros.join('; ')).toBe(true);
  });

  it('4D × 4D: roda Diablo no F:D recusa (regra 3 do dono: os 4D não misturam)', () => { // claude---(oficina-regras)
    const r = montarCombo(dados, { face: 'nemesis', clearWheel: 'nemesis', metalWheel: 'diablo', tip: 'f-d' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.erros.join('\n')).toMatch(/Big Bang Pegasis F:D, que não mistura/);
  });

  // claude---(oficina-sem-hybrid)
  it('sistema: roda 4D com ponta comum recusa pela regra 3; Hybrid com clear wheel comum monta sem aviso, até no `sistemaEstrito`', () => {
    const quatro = { face: 'nemesis', clearWheel: 'nemesis', metalWheel: 'diablo', track: '105', tip: 'rf' };
    const a = montarCombo(dados, quatro); // claude---(oficina-regras) hoje a roda 4D é de bey bloqueado: recusa pela regra 3
    expect(a.ok).toBe(false);
    if (!a.ok) expect(a.erros.join('\n')).toMatch(/Diablo Nemesis X:D, que não mistura/);
    const hib = { face: 'pegasus', clearWheel: 'pegasus', metalWheel: 'mercury', track: '85', tip: 'xf' };
    const h = montarCombo(dados, hib);
    expect(h.ok, h.ok ? '' : h.erros.join('; ')).toBe(true);
    if (h.ok) expect(h.avisos).toEqual([]); // claude---(oficina-sem-hybrid) o aviso do par Hybrid saiu (decisão do dono, 06-10-2026)
    expect(montarCombo(dados, hib, { sistemaEstrito: true }).ok).toBe(true);
  });

  it('modo que o combo não tem vira erro legível, e a entrada não é mexida', () => {
    const antes = dados.beys.size;
    const r = montarCombo(dados, dados.beys.get('storm-pegasus-105rf')!.pecas, { modo: 'xis' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.erros[0]).toMatch(/modo 'xis' não existe/);
    expect(dados.beys.size).toBe(antes);
  });
});
