// claude---(content-teste-dados-reais)
// Roda só quando o pipeline já gerou as geometrias reais.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const raiz = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const prontas = existsSync(join(raiz, 'data', 'geometria', 'mw-storm.gerado.ts'));
const alturasProntas = existsSync(join(raiz, 'data', 'estadios', 'bb10.alturas.gerado.ts'));
const mm = (x: number) => x * 1000;

describe('dados reais do slice', () => {
  it('os 77 contornos gerados carregam; só a L-Drago II, o R145 e o core do L-Drago Destroy têm borracha', async () => { // claude---(beys-lote-a) claude---(beys-lote-b) claude---(sistema-4d) claude---(integra-modelos) claude---(integra-stl)
    const dados = await carregarDadosNode(raiz);
    expect(dados.erros.filter((e) => e.startsWith('data/contornos/'))).toEqual([]);
    expect([...dados.contornos.keys()].sort()).toEqual([
      'bo-f-d', 'bo-f-s', 'bo-x-d', 'cw-aquario', 'cw-aries', 'cw-befall', 'cw-blaze', 'cw-bull', 'cw-byxis', 'cw-capricorn',
      'cw-cetus', 'cw-destroyer', 'cw-eagle', 'cw-fireblaze', 'cw-horuseus', 'cw-kerbecs', 'cw-kronos', 'cw-l-drago-destroy',
      'cw-l-drago-ii', 'cw-lacerta', 'cw-leone', 'cw-leone-ii', 'cw-libra', 'cw-lyre', 'cw-nemesis', 'cw-pegasus', 'cw-pegasus-ii',
      'cw-pegasus-iii', 'cw-sagittario', 'cw-scorpio', 'cw-unicorno', 'cw-wolf', 'cw-zurafa', 'mw-burn', 'mw-cosmic', 'mw-dark',
      'mw-diablo', 'mw-earth', 'mw-evil', 'mw-fang', 'mw-flame', 'mw-galaxy', 'mw-grand', 'mw-gravity', 'mw-hades',
      'mw-l-drago-destroy', 'mw-meteo', 'mw-ray', 'mw-rock', 'mw-scythe', 'mw-sol', 'mw-spiral', 'mw-storm', 'mw-thermal',
      'mw-vulcan', 'tr-100', 'tr-105', 'tr-130', 'tr-135', 'tr-145', 'tr-230', 'tr-ad145', 'tr-bd145', 'tr-c145', 'tr-d125',
      'tr-df145', 'tr-ed145', 'tr-h145', 'tr-lw105', 'tr-m145', 'tr-r145', 'tr-t125', 'tr-uw145', 'tr-v145', 'tr-w105', 'tr-wa130',
      'tr-wd145',
    ]);
    expect([...dados.contornos.values()].filter((c) => c.borracha).map((c) => c.id).sort()).toEqual(['cw-l-drago-destroy', 'cw-l-drago-ii', 'tr-r145']); // claude---(integra-stl)
  });

  it.skipIf(!prontas)('carrega sem erros e os 30 beys compilam dentro das faixas físicas', async () => { // claude---(assets-l1a) claude---(assets-l1b) claude---(beys-lote-a) claude---(beys-lote-b) claude---(sistema-4d) claude---(integra-modelos) claude---(integra-stl)
    const dados = await carregarDadosNode(raiz);
    expect(dados.erros).toEqual([]);
    expect([...dados.beys.keys()].sort()).toEqual([
      'big-bang-pegasis-f-d', 'burn-fireblaze-135ms', 'dark-bull-h145sd', 'dark-wolf-df145fs', 'diablo-nemesis-x-d',
      'earth-eagle-145wd', 'evil-befall-uw145ewd', 'fang-leone-130w2d', 'flame-byxis-230wd', 'flame-libra-t125es',
      'flame-sagittario-c145s', 'galaxy-pegasus-w105r2f', 'grand-cetus-wd145rs', 'gravity-destroyer-ad145wd', 'hades-kerbecs-bd145ds',
      'l-drago-destroy-f-s', 'meteo-l-drago-lw105lf', 'ray-unicorno-d125cs', 'rock-aries-ed145b', 'rock-leone-145wb',
      'rock-scorpio-t125jb', 'rock-zurafa-r145wb', 'scythe-kronos-t125eds', 'sol-blaze-v145as', 'spiral-lyre-ed145mf',
      'storm-aquario-100hf-s', 'storm-capricorn-m145q', 'storm-pegasus-105rf', 'thermal-lacerta-wa130hf', 'vulcan-horuseus-145d', // claude---(integra-modelos) sol-blaze-v145as
    ]);

    const linhas = ['bey | m g | I3 kg·m² | I1 kg·m² | l mm | raio mm | base mm'];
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
      const quatroD = !dados.beys.get(spec.id)!.pecas.track;
      expect(spec.massa * 1000).toBeGreaterThan(quatroD ? 50 : 34);
      // claude---(beys-lote-b) tetos de dado (não de física), subidos com o OK do dono (03-10-2026) para os pesados da saga
      // Metal: o Hades Kerbecs BD145DS soma 52,8 g pela Fandom (Fusion Wheel - Hades 39,6; Spin Track - Boost Disk 145 8;
      // Energy Ring - Kerbecs 3,5; Face Bolt - Kerbecs 1; Performance Tip - Defense Spike 0,7) e dá I3 1,73e-5. Teto de
      // 60 g (era 41) e de I3 2,0e-5 (era 1,5e-5): ~14% de folga sobre o Hades; o I3 de um bey de 60 g com o raio dele seria 1,96e-5.
      expect(spec.massa * 1000).toBeLessThan(quatroD ? 65 : 60);
      expect(spec.I3).toBeGreaterThan(6e-6);
      expect(spec.I3).toBeLessThan(quatroD ? 2.5e-5 : 2.0e-5);
      expect(spec.I1).toBeGreaterThan(3e-6);
      expect(spec.I1).toBeLessThan(quatroD ? 1.5e-5 : 1.2e-5);
      expect(mm(spec.l)).toBeGreaterThan(14);
      // claude---(assets-l1b) só o Flame Byxis 230WD: o track 230 (23 mm, o mais alto da saga Metal) põe o centro de massa a 26,41 mm (hR 25,45 da
      // montagem do STL do dono); a altura é real, não arredondamento, e o teto geral de 24 mm continua para todos os outros
      expect(mm(spec.l)).toBeLessThan(spec.id === 'flame-byxis-230wd' ? 28 : 24); // altura da roda (até 18 mm) + centro da roda (~4 mm)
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
