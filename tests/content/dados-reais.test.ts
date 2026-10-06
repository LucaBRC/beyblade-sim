// claude---(content-teste-dados-reais)
// Roda só quando o pipeline já gerou as geometrias reais.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { BEYS_DUMP_SOLTAS, CONTORNOS_DUMP_SOLTAS } from '../pipeline/massas-dump-soltas.ts'; // claude---(leva-dump-soltas)
import { CONTORNOS_THINGIVERSE } from '../pipeline/massas-thingiverse.ts'; // claude---(leva-thingiverse)
import { CONTORNOS_METAL_PECAS } from '../pipeline/massas-metal-pecas.ts'; // claude---(metal-pecas)
import { IDS_V2B } from '../ids-v2b.ts'; // claude---(leva-v2-b)
import { IDS_COMBOS_EXTRAS } from '../ids-combos-extras.ts'; // claude---(combos-extras)
import { IDS_METAL_C } from '../ids-metal-c.ts'; // claude---(metal-c)
import { IDS_METAL_D } from '../ids-metal-d.ts'; // claude---(metal-d)
import { IDS_UML_DRAGO } from '../ids-uml-drago.ts'; // claude---(uml-drago)
import { IDS_METAL_B } from '../ids-metal-b.ts'; // claude---(metal-b)
import { IDS_METAL_A } from '../ids-metal-a.ts'; // claude---(metal-a)
// claude---(leva-v2-a) os 8 beys v2 do STL do dono da leva 8a
const V2A = [
  'galaxy-pegasus-w105r2f-v2',
  'gravity-destroyer-ad145wd-v2',
  'hades-kerbecs-bd145ds-v2',
  'meteo-l-drago-lw105lf-v2',
  'ray-unicorno-d125cs-v2',
  'storm-aquario-100hf-s-v2',
  'storm-capricorn-m145q-v2',
  'vulcan-horuseus-145d-v2',
];

const raiz = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const prontas = existsSync(join(raiz, 'data', 'geometria', 'mw-storm.gerado.ts'));
const alturasProntas = existsSync(join(raiz, 'data', 'estadios', 'bb10.alturas.gerado.ts'));
const mm = (x: number) => x * 1000;

/**
 * claude---(integra-assets) Teto de `l` (mm) por bey que passa do geral de 24: a altura é real, não arredondamento. O Flame Byxis 230WD (track
 * 230, 23 mm) põe o centro de massa a 26,41 mm; o Flash Sagittario 230WD (track 230 + roda 4D sobre o core, hR 24,66 da montagem do STL do dono) a ~26,9; o Duo
 * Uranus 230WD (track 230, hR 22,34) a 26,3.
 */
/**
 * claude---(integra-assets) Piso de `l` (mm) por bey que passa do geral de 14: o Lightning L-Drago 100HF (track 100, hR 10,85 da montagem do STL do dono) é o
 * mais baixo da saga, `l` 13,69.
 */
// claude---(leva-dump-combos) Bakushin Susanow 90WF: track 90, hR 9,29 (folga ponta × track do dump), l 13,77 // claude---(integra-assets) Omega Dragonis 85XF:
// track 85, hR 8,64, l 13,95
// claude---(metal-c) aproximação: o Twisted Befall BD145RSF soma 60,3 g (Twisted 47,6 + BD145 8,0 + Befall 2,9 + face 1,0 + RSF 0,8, da Fandom); o teto de
// sanidade é de 60 g. A massa não é arredondada: o sim usa os 60,3 g reais; só o teto de sanidade sobe para 60,5, só para este id (as 5 peças são as dos
// beys de fábrica). O teto geral de 60 g (e o de I3 e I1) continua igual para todos os outros
const TETO_MASSA_G: Record<string, number> = { 'twisted-befall-bd145rsf': 60.5 };
// claude---(uml-drago) os 3 Ultimate Meteo L-Drago Assault 85XF (track 85, mesmo l do Omega Dragonis 85XF)
const L_MIN_MM: Record<string, number> = {
  'lightning-l-drago-100hf': 13, 'omega-dragonis-85xf': 13, 'bakushin-susanow-90wf': 13, 'ultimate-meteo-l-drago-assault-85xf': 13,
  'ultimate-meteo-l-drago-assault-85xf-bb123': 13, 'ultimate-meteo-l-drago-assault-85xf-supreme': 13
};
// claude---(leva-v2-b) a v2 repete as peças da v1 (track 230, mesmo l); claude---(metal-d) o Evil Kerbecs 230XF também tem o track 230
const L_MAX_MM: Record<string, number> = {
  'flame-byxis-230wd': 28, 'flash-sagittario-230wd': 28, 'duo-uranus-230wd': 28, 'flame-byxis-230wd-v2': 28, 'evil-kerbecs-230xf': 28,
};

/** claude---(leva-evolution-ds) os 21 contornos das peças do Evolution (3DS), DS e mobile */
const CONTORNOS_LEVA_EVOLUTION_DS = [
  'cw-beelzeb', 'cw-destructor-mobile', 'cw-jupiter-mobile', 'cw-mac-ds', 'cw-striker-mobile', 'mw-ancient-ds', 'mw-aquario-ds', 'mw-big-ds', 'mw-bull-ds',
  'mw-byakko',
  'mw-disaster-ds', 'mw-fenrir', 'mw-garudas', 'mw-leone-ds', 'mw-pegasus-ds', 'mw-pisces-ds', 'mw-quetzalcoatl-ds', 'mw-sagittario-ds', 'mw-virgo-ds',
  'tr-320-ds', 'tr-sd160',
];

describe('dados reais do slice', () => {
  // claude---(beys-lote-a) claude---(beys-lote-b) claude---(sistema-4d) claude---(integra-modelos) claude---(integra-stl) claude---(modos-assets)
  // claude---(juntar-6)
  it('os 179 contornos gerados carregam; só a L-Drago II, o R145, o core do L-Drago Destroy, o do Destructor do dump e a roda Fusion têm borracha',
    async () => {
    const dados = await carregarDadosNode(raiz);
    expect(dados.erros.filter((e) => e.startsWith('data/contornos/'))).toEqual([]);
    expect([...dados.contornos.keys()].sort()).toEqual([...CONTORNOS_DUMP_SOLTAS, // claude---(leva-dump-soltas)
      'bo-bd', 'bo-dd', 'bo-f-d', 'bo-f-s', 'bo-x-d', 'cw-anubius', 'cw-aquario', 'cw-aries', 'cw-befall', 'cw-blaze', 'cw-bull',
      'cw-byxis', 'cw-capricorn', 'cw-cetus', 'cw-cygnus', 'cw-destroyer', 'cw-dragonis', 'cw-eagle', 'cw-fireblaze',
      'cw-gasher', 'cw-hades', 'cw-herculeo', 'cw-horuseus', 'cw-jupiter', 'cw-kerbecs', 'cw-kronos', 'cw-l-drago-assault', 'cw-l-drago-destroy',
      'cw-l-drago-i', 'cw-l-drago-ii', 'cw-lacerta', 'cw-leone', 'cw-leone-ii', 'cw-libra', 'cw-lynx', 'cw-lyre', 'cw-nemesis',
      'cw-nemesis-x', 'cw-orion', 'cw-pegasus', 'cw-pegasus-i', 'cw-pegasus-ii', 'cw-pegasus-iii', 'cw-quetzalcoatl', 'cw-rex',
      'cw-sagittario', 'cw-sagittario-ii', 'cw-samurai', 'cw-scorpio', 'cw-serpent', 'cw-striker-ii', 'cw-susanow', 'cw-tempo',
      'cw-unicorno', 'cw-uranus', 'cw-variares-pc', 'cw-virgo', 'cw-wolf', 'cw-zurafa', 'mw-bakushin', 'mw-beat', 'mw-blitz',
      'mw-burn', 'mw-cosmic', 'mw-counter', 'mw-cyclone', 'mw-dark', 'mw-death', 'mw-death-defesa', 'mw-diablo', 'mw-duo',
      'mw-duo-ataque', 'mw-earth', 'mw-evil', 'mw-fang', 'mw-flame', 'mw-flash', 'mw-flash-ataque', 'mw-fusion', 'mw-galaxy',
      'mw-grand', 'mw-gravity', 'mw-hades', 'mw-ifrit', 'mw-jade', 'mw-kreis', 'mw-kreis-ataque', 'mw-l-drago-destroy',
      'mw-lightning', 'mw-mercury', 'mw-meteo', 'mw-nightmare', 'mw-omega', 'mw-omega-barrage', 'mw-phantom',
      'mw-phantom-ataque', 'mw-poison', 'mw-proto', 'mw-ray', 'mw-rock', 'mw-scythe', 'mw-sol', 'mw-spiral', 'mw-storm',
      'mw-thermal', 'mw-twisted', 'mw-variares-frame', 'mw-vulcan', 'mw-wing', 'tr-100', 'tr-105', 'tr-125', 'tr-130', 'tr-135',
      'tr-145', 'tr-230', 'tr-85', 'tr-90', 'tr-ad145', 'tr-bd145', 'tr-c145', 'tr-d125', 'tr-df145', 'tr-ed145', 'tr-h145',
      'tr-lw105', 'tr-m145', 'tr-r145', 'tr-s130', 'tr-sw145', 'tr-t125', 'tr-th170', 'tr-uw145', 'tr-v145', 'tr-w105',
      'tr-w145', 'tr-wa130', 'tr-wd145',
      ...CONTORNOS_THINGIVERSE, // claude---(leva-thingiverse) 4 rodas, 2 clear wheels e 2 tracks (a lista inteira é ordenada abaixo)
      ...CONTORNOS_LEVA_EVOLUTION_DS, // claude---(leva-evolution-ds) +21 contornos
      ...CONTORNOS_METAL_PECAS, // claude---(metal-pecas) +3 tracks (DF105, CH120, GB145)
      'cw-aquario-v2', 'mw-storm-aquario-v2', 'tr-100-aquario-v2', // claude---(leva-v2-a)
    // claude---(juntar-6) uniao: dump-combos e rex-serpent (137) + CONTORNOS_DUMP_SOLTAS (10) + CONTORNOS_THINGIVERSE (8) + CONTORNOS_LEVA_EVOLUTION_DS (21) +
    // 3 do Storm Aquario v2 (leva-v2-a) = 179 com os 5 fundos 4D
    ].sort());
    // claude---(integra-stl) claude---(integra-assets) Fusion Hades: borracha do STL
    expect([...dados.contornos.values()].filter((c) => c.borracha).map((c) => c.id).sort()).toEqual(
      ['cw-destructor-dump', 'cw-l-drago-destroy', 'cw-l-drago-ii', 'mw-fusion', 'tr-r145']
    );
  });

  // claude---(leva-dump-combos) claude---(juntar-6) claude---(assets-l1a) claude---(assets-l1b) claude---(beys-lote-a) claude---(beys-lote-b)
  // claude---(sistema-4d) claude---(integra-modelos) claude---(integra-stl)
  it.skipIf(!prontas)('carrega sem erros e os 74 beys compilam dentro das faixas físicas', async () => {
    const dados = await carregarDadosNode(raiz);
    expect(dados.erros).toEqual([]);
    expect([...dados.beys.keys()].sort()).toEqual([...BEYS_DUMP_SOLTAS, // claude---(leva-dump-soltas)
      'bakushin-susanow-90wf', 'beat-lynx-th170wd', 'big-bang-pegasis-f-d', 'blitz-striker-100rsf', 'burn-fireblaze-135ms', 'counter-leone-d125b',
      'dark-bull-h145sd',
      'dark-wolf-df145fs', 'death-quetzalcoatl-125rdf', 'diablo-nemesis-x-d', 'duo-uranus-230wd', 'earth-eagle-145wd',
      'evil-befall-uw145ewd', 'fang-leone-130w2d', 'flame-byxis-230wd', 'flame-libra-t125es', 'flame-sagittario-c145s',
      'flash-sagittario-230wd', 'fusion-hades-ad145swd', 'galaxy-pegasus-w105r2f', 'grand-cetus-wd145rs', 'gravity-destroyer-ad145wd',
      'hades-kerbecs-bd145ds', 'kreis-cygnus-145wd', 'l-drago-destroy-f-s', 'lightning-l-drago-100hf', 'mercury-anubis-85xf',
      'meteo-l-drago-lw105lf', 'omega-dragonis-85xf', 'phantom-orion-b-d', 'proto-nemesis-ad145d', 'ray-unicorno-d125cs',
      'rock-aries-ed145b', 'rock-leone-145wb', 'rock-scorpio-t125jb', 'rock-zurafa-r145wb', 'samurai-ifrit-w145cf', 'scythe-kronos-t125eds',
      'sol-blaze-v145as', 'spiral-lyre-ed145mf', 'storm-aquario-100hf-s', 'storm-capricorn-m145q', 'storm-pegasus-105rf',
      'storm-pegasus-105rf-v2', 'thermal-lacerta-wa130hf', 'twisted-tempo-145wd', 'variares-d-d', 'vulcan-horuseus-145d',
      'wing-pegasis-90wf',
    // claude---(leva-rex-serpent) +2 beys; claude---(juntar-6) +Cyclone Herculeo 105F; claude---(leva-evolution-ds) +Hell Beelzeb 125XF; claude---(leva-v2-a)
    // +8 v2; claude---(combos-extras) +22 combos oficiais de peças que o jogo já tinha
    ].concat(
      ['nightmare-rex-sw145sd', 'poison-serpent-sw145sd', 'cyclone-herculeo-105f', 'hell-beelzeb-125xf'], IDS_V2B, V2A, IDS_COMBOS_EXTRAS,
      IDS_METAL_A, IDS_METAL_B, IDS_METAL_C, IDS_METAL_D, IDS_UML_DRAGO
      // claude---(metal-a) claude---(metal-b) claude---(metal-c) claude---(metal-d) claude---(uml-drago)
    ).sort());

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
      const quatroD = !dados.beys.get(spec.id)!.pecas.track;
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
      expect(mm(spec.l)).toBeGreaterThan(L_MIN_MM[spec.id] ?? 14); // claude---(integra-assets) Lightning L-Drago 100HF
      // claude---(assets-l1b) só o Flame Byxis 230WD: o track 230 (23 mm, o mais alto da saga Metal) põe o centro de massa a 26,41 mm (hR 25,45 da
      // montagem do STL do dono); a altura é real, não arredondamento, e o teto geral de 24 mm continua para todos os outros
      // claude---(integra-assets) Flash Sagittario também // altura da roda (até 18 mm) + centro da roda (~4 mm)
      expect(mm(spec.l)).toBeLessThan(L_MAX_MM[spec.id] ?? 24);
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
