// claude---(oficina-logica)
// Oficina de combos (lógica): os 46 beys de fábrica remontados pelas peças dão a mesma spec e os mesmos atributos (bit a bit),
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
import { BEYS_DUMP_SOLTAS } from '../pipeline/massas-dump-soltas.ts'; // claude---(leva-dump-soltas)
import { IDS_V2B } from '../ids-v2b.ts'; // claude---(leva-v2-b)
import { IDS_COMBOS_EXTRAS } from '../ids-combos-extras.ts'; // claude---(combos-extras)
import { IDS_METAL_C } from '../ids-metal-c.ts'; // claude---(metal-c)
import { IDS_METAL_D } from '../ids-metal-d.ts'; // claude---(metal-d)
import { IDS_UML_DRAGO, VARIANTES_UML_DRAGO } from '../ids-uml-drago.ts'; // claude---(uml-drago)
import { IDS_METAL_B } from '../ids-metal-b.ts'; // claude---(metal-b)
import { IDS_METAL_A } from '../ids-metal-a.ts'; // claude---(metal-a)

const raiz = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
let dados: Dados;
beforeAll(async () => {
  dados = await carregarDadosNode(raiz);
  expect(dados.erros).toEqual([]);
}, 60_000); // claude---(juntar-6) carregar 74 beys sob a carga do portao passa dos 10 s

describe('oficina: os beys de fábrica remontados pelas peças', () => {
  // claude---(leva-v2-b) claude---(juntar-6) as 7 versões v2 da leva 8b repetem as peças e o hR da v1 (só o glb pintado muda). O `montarBey` acha o bey de
  // fábrica idêntico por ordem de id (a v1 vem antes da v2), então o combo das peças devolve a v1. As v1 voltam ao laço bit a bit; as v2 ficam fora dele:
  // o combo delas é o da v1 e a spec sairia com o id e o nome da v1, não com os da v2.
  // claude---(uml-drago) as variantes B e C do Assault repetem as peças e o hR do A (só o glb pintado muda): ficam fora do laço, como as v2
  const v2 = (b: { id: string }) => IDS_V2B.includes(b.id) || VARIANTES_UML_DRAGO.includes(b.id);
  const semV2 = () => [...dados.beys.values()].filter((b) => !v2(b));
  it('são 67 combos de peças distintos (+ as 7 v2 da leva 8b, que repetem os da v1; as 8 v2 da leva 8a têm face ou peça própria)', () => {
    // claude---(juntar-6) 59 + 7 v2 (leva 8b) + 8 v2 (leva 8a); claude---(combos-extras) +21 combos de peças já existentes
    // claude---(metal-a) claude---(metal-b) claude---(metal-c) claude---(metal-d) +16, +13, +22 e +8 combos oficiais de peças já existentes
    const trilhas = IDS_METAL_A.length + IDS_METAL_B.length + IDS_METAL_C.length + IDS_METAL_D.length;
    const uml = IDS_UML_DRAGO.length - VARIANTES_UML_DRAGO.length; // claude---(uml-drago) 3 beys, 1 combo de peças: o B e o C repetem o A
    expect(dados.beys.size).toBe(53 + BEYS_DUMP_SOLTAS.length + IDS_V2B.length + 8 + IDS_COMBOS_EXTRAS.length + trilhas + IDS_UML_DRAGO.length);
    const chaves = new Set([...dados.beys.values()].map((b) => JSON.stringify(b.pecas)));
    // claude---(juntar-6) claude---(combos-extras) os 21 são combos de peças distintos
    expect(chaves.size).toBe(53 + BEYS_DUMP_SOLTAS.length + 8 + IDS_COMBOS_EXTRAS.length + trilhas + uml);
    // claude---(combos-extras)
    expect(new Set(semV2().map((b) => JSON.stringify(b.pecas))).size)
      .toBe(53 + BEYS_DUMP_SOLTAS.length + 8 + IDS_COMBOS_EXTRAS.length + trilhas + uml);
  });

  it('cada v2 da leva 8b tem as peças e o sentido de uma v1, e o combo dessas peças monta e acha a v1', () => { // claude---(leva-v2-b)
    for (const id of IDS_V2B) {
      const dois = dados.beys.get(id)!, um = dados.beys.get(id.slice(0, -3))!;
      expect(um, id).toBeDefined();
      expect(dois.pecas, id).toEqual(um.pecas);
      expect(dois.sentido, id).toBe(um.sentido);
      expect(montarCombo(dados, dois.pecas).ok, id).toBe(true);
      expect((montarBey(dados, dois.pecas) as { bey: { id: string } }).bey.id, id).toBe(um.id); // claude---(juntar-6) a v1, por ordem de id
    }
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
    expect(casos).toBeGreaterThanOrEqual(46 + BEYS_DUMP_SOLTAS.length); // claude---(leva-dump-soltas)
  });

  it('com outro id e sem ser o bey de fábrica, o hR e os modos vêm do doador e a spec só muda no id e no nome', () => {
    for (const bey of semV2()) { // claude---(leva-v2-b)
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

  it('o hR estimado pela folga ponta × track erra, nos 56 beys com track (fora a leva dump-soltas e as v2 da leva 8b), uma mediana < 0,6 mm e no máximo 3,5 mm',
    () => {
    // claude---(leva-dump-soltas) fora os 6 beys da leva: o hR deles vem deste mesmo estimador (circular), não de um STL; claude---(leva-v2-b) fora as v2
    // (repetem a v1)
    // claude---(combos-extras) fora os 21: hR deste mesmo estimador (circular; conferente Opus)
    // claude---(metal-a) claude---(metal-b) claude---(metal-c) claude---(metal-d) fora os 16, os 13, os 22 e os 8 das trilhas: o hR deles também vem
    // deste estimador (circular)
    const erros = semV2().filter((b) => b.pecas.track !== undefined && !BEYS_DUMP_SOLTAS.includes(b.id) && !IDS_COMBOS_EXTRAS.includes(b.id)
      && !IDS_METAL_A.includes(b.id) && !IDS_METAL_B.includes(b.id) && !IDS_METAL_C.includes(b.id) && !IDS_METAL_D.includes(b.id)
      && !IDS_UML_DRAGO.includes(b.id)) // claude---(uml-drago) hR do designer, não do STL do dono
      .map((b) => Math.abs(hRPelaFolga(dados, b.pecas) - compilarBey(b.id, dados).roda.alturaBase) * 1000).sort((a, b) => a - b);
    // claude---(juntar-6) +8 v2 da leva 8a, que têm o hR do STL; dump-combos (+3 com track), Rex/Serpent (+2), Herculeo 105F (+1) e Hell Beelzeb 125XF (+1;
    // erro de 2,2 mm, ver o bey): a mediana é o índice n/2
    expect(erros.length).toBe(56);
    expect(erros[28]!).toBeLessThan(0.6);
    expect(erros[55]!).toBeLessThan(3.5);
  });

  it('as rodas 4D de fábrica são as das 5 pontas de fundo 4D', () => {
    expect([...rodasDe4D(dados)].sort()).toEqual(['cosmic', 'diablo', 'l-drago-destroy', 'phantom', 'variares-frame']);
  });
});

describe('oficina: cinco combos trocados', () => {
  const comum = { face: 'pegasus', clearWheel: 'pegasus', metalWheel: 'storm' };

  it('1. Storm com track 105 e a ponta WD do Earth Eagle: aceita, hR estimado, massa pelas peças', () => {
    const r = montarCombo(dados, { ...comum, track: '105', tip: 'wd' });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const massa = dados.faces.get('pegasus')!.massa.si + dados.clearWheels.get('pegasus')!.massa.si
      + dados.metalWheels.get('storm')!.massa.si + dados.tracks.get('105')!.massa.si + dados.tips.get('wd')!.massa.si;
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
