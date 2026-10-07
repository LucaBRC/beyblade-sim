// claude---(content-teste-dados-reais)
// Roda só quando o pipeline já gerou as geometrias reais.
// claude---(testes-invariantes) Sem lista de ids por leva: o que se confere são invariantes do disco e das peças (todo arquivo de data/beys vira um bey de
// mesmo id, todo contorno é o de uma peça que o pipeline mede, as faixas físicas valem para todo bey); uma leva nova de beys ou de peças não edita este
// arquivo.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { FONTES } from '../../pipeline/fontes.ts'; // claude---(testes-invariantes) as peças que o pipeline mede (e as que têm malha de borracha)

const raiz = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const prontas = existsSync(join(raiz, 'data', 'geometria', 'mw-storm.gerado.ts'));
const alturasProntas = existsSync(join(raiz, 'data', 'estadios', 'bb10.alturas.gerado.ts'));
const mm = (x: number) => x * 1000;

// claude---(metal-c) aproximação: o Twisted Befall BD145RSF soma 60,3 g (Twisted 47,6 + BD145 8,0 + Befall 2,9 + face 1,0 + RSF 0,8, da Fandom); o teto de
// sanidade é de 60 g. A massa não é arredondada: o sim usa os 60,3 g reais; só o teto de sanidade sobe para 60,5, só para este id (as 5 peças são as dos
// beys de fábrica). O teto geral de 60 g (e o de I3 e I1) continua igual para todos os outros
const TETO_MASSA_G: Record<string, number> = { 'twisted-befall-bd145rsf': 60.5 };
/**
 * claude---(testes-invariantes) O piso e o teto de `l` (mm) vêm da altura do track do bey, não de uma tabela por id: a altura é real, não arredondamento.
 * Track de até 10 mm (85, 90 e 100) põe o centro de massa mais baixo, a partir de 13 mm (Omega Dragonis 85XF 13,95; Bakushin Susanow 90WF 13,77; Lightning
 * L-Drago 100HF 13,69, o mais baixo da saga); o track 230 (23 mm) o põe em 26,3 a 27,1 mm (teto 28); os demais, e o fundo 4D (sem track), ficam em 14 a 24 mm.
 */
const limitesL = (alturaTrackMm: number | undefined): readonly [number, number] =>
  alturaTrackMm === undefined ? [14, 24] : [alturaTrackMm <= 10 ? 13 : 14, alturaTrackMm > 20 ? 28 : 24];

describe('dados reais do slice', () => {
  // claude---(testes-invariantes) o conjunto de contornos é o que o pipeline mede (medir-contornos: rodas de metal, clear wheels, tracks e fundos 4D), nem um
  // a mais nem a menos; só as peças que o pipeline marca com malha de borracha a têm
  it('todo contorno gerado carrega e é o de uma peça que o pipeline mede (sem faltar nem sobrar); só malha de borracha tem borracha', async () => {
    const dados = await carregarDadosNode(raiz);
    expect(dados.erros.filter((e) => e.startsWith('data/contornos/'))).toEqual([]);
    const medidas = FONTES.filter((f) => /^(mw|cw|tr)-/.test(f.id) || f.fundo4d === true).map((f) => f.id).sort();
    expect([...dados.contornos.keys()].sort()).toEqual(medidas);
    for (const id of dados.contornos.keys()) expect(dados.geometrias.has(id), id).toBe(true); // o contorno tem a geometria da mesma peça
    const comBorracha = FONTES.filter((f) => f.malhaBorracha !== undefined || f.borrachaStl !== undefined).map((f) => f.id).sort();
    expect([...dados.contornos.values()].filter((c) => c.borracha).map((c) => c.id).sort()).toEqual(comBorracha);
  });

  // claude---(testes-invariantes) todo arquivo de data/beys é um bey de mesmo id, e as 5 peças de cada um existem (o carregador acusa em `erros`)
  it.skipIf(!prontas)('todo arquivo de data/beys carrega como um bey de mesmo id e todo bey compila dentro das faixas físicas', async () => {
    const dados = await carregarDadosNode(raiz);
    expect(dados.erros).toEqual([]);
    const arquivos = readdirSync(join(raiz, 'data', 'beys')).filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3)).sort();
    expect([...dados.beys.keys()].sort()).toEqual(arquivos);
    expect(arquivos.length).toBeGreaterThan(0);

    const linhas =['bey | m g | I3 kg·m² | I1 kg·m² | l mm | raio mm | base mm'];
    const casos = [...dados.beys.values()].map((bey) => {
      const { face, clearWheel, metalWheel, track, tip } = bey.pecas;
      const somaPecas =
        dados.faces.get(face)!.massa.si + dados.clearWheels.get(clearWheel)!.massa.si +
        dados.metalWheels.get(metalWheel)!.massa.si + (track !== undefined ? dados.tracks.get(track)!.massa.si : 0) + // claude---(sistema-4d) fundo 4D
        dados.tips.get(tip)!.massa.si;
      const spec = compilarBey(bey.id, dados);
      linhas.push([
        bey.id, (spec.massa * 1000).toFixed(2), spec.I3.toExponential(3), spec.I1.toExponential(3),
        mm(spec.l).toFixed(2), mm(spec.roda.raio).toFixed(2), mm(spec.roda.alturaBase).toFixed(2),
      ].join(' | '));
      return { spec, somaPecas };
    });
    console.log(linhas.join('\n'));
    for (const t of dados.tracks.values()) {
      const gm = dados.geometrias.get(t.geometria)!;
      console.log(`track ${t.id}: malha ${mm(gm.yMax - gm.yMin).toFixed(2)} mm, declarada ${mm(t.altura.si).toFixed(2)} mm`);
    }

    for (const { spec, somaPecas } of casos) {
      expect(Math.abs(spec.massa - somaPecas) * 1000).toBeLessThan(0.01);
      // claude---(sistema-4d) os 4D (fundo 4D, sem track) são outra classe: roda 4D de 41–51 g (Fandom), bey de 52 (Big Bang Pegasis) a 63 g (Diablo Nemesis)
      const track = dados.beys.get(spec.id)!.pecas.track;
      const quatroD = !track;
      expect(spec.massa * 1000).toBeGreaterThan(quatroD ? 50 : 34);
      // claude---(beys-lote-b) tetos de dado (não de física), subidos com o OK do dono (03-10-2026) para os pesados da saga
      // Metal: o Hades Kerbecs BD145DS soma 52,8 g pela Fandom (Fusion Wheel - Hades 39,6; Spin Track - Boost Disk 145 8;
      // Energy Ring - Kerbecs 3,5; Face Bolt - Kerbecs 1; Performance Tip - Defense Spike 0,7) e dá I3 1,73e-5. Teto de
      // 60 g (era 41) e de I3 2,0e-5 (era 1,5e-5): ~14% de folga sobre o Hades; o I3 de um bey de 60 g com o raio dele seria 1,96e-5.
      expect(spec.massa * 1000).toBeLessThan(TETO_MASSA_G[spec.id] ?? (quatroD ? 65 : 60)); // claude---(metal-c)
      expect(spec.I3).toBeGreaterThan(6e-6);
      expect(spec.I3).toBeLessThan(quatroD ? 2.5e-5 : 2.0e-5);
      expect(spec.I1).toBeGreaterThan(3e-6);
      expect(spec.I1).toBeLessThan(quatroD ? 1.5e-5 : 1.2e-5);
      const [lMin, lMax] = limitesL(track === undefined ? undefined : mm(dados.tracks.get(track)!.altura.si)); // claude---(testes-invariantes)
      expect(mm(spec.l), spec.id).toBeGreaterThan(lMin);
      expect(mm(spec.l), spec.id).toBeLessThan(lMax);
      expect(mm(spec.roda.raio)).toBeGreaterThan(20);
      expect(mm(spec.roda.raio)).toBeLessThan(26);
    }
  });

  it.skipIf(!prontas || !alturasProntas)('estádio BB-10 compila', async () => {
    const dados = await carregarDadosNode(raiz);
    const e = compilarEstadio('bb10', dados);
    expect(e.alturas).toHaveLength(e.n * e.n);
    const maior = e.alturas.reduce((a, b) => Math.max(a, b), 0);
    console.log(`bb10: n=${e.n}, passo=${(e.passo * 1000).toFixed(2)} mm, altura máx=${(maior * 1000).toFixed(1)} mm`);
    expect(maior).toBeGreaterThan(0);
  });
});
