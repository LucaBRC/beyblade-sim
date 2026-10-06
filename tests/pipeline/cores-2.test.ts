// claude---(cores-2)
// A leva cores-2 só mexe em arte (Python do pipeline, glb e PNG fora do git): este teste confere o que dá para conferir sem o Blender,
// que os dados e os scripts se enxergam (ids de bey que existem, o PNG que um script grava é o que a paleta pede, a fonte de cada cor
// está escrita) e que o conserto da paleta não apaga a entrada que uma leva anterior já pôs no mesmo bey.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const ler = (rel: string): string => readFileSync(join(RAIZ, rel), 'utf8');
const PALETA_CORES_2 = ler('pipeline/blender/paleta_cores_2.py');
const RECEITAS = ler('pipeline/cores/receitas.py');
const BEYS_DA_LEVA = ['counter-leone-d125b', 'rock-aries-ed145b', 'rock-scorpio-t125jb', 'rock-zurafa-r145wb', 'thermal-lacerta-wa130hf'];

describe('cores-2: os cinco beys sem fonte de cor, o Counter Leone e o Flash Sagittario', () => {
  it('cada chave de paleta_cores_2.py é um bey dos dados, e os cinco beys estão lá', () => {
    const ids = [...PALETA_CORES_2.matchAll(/^ {4}"([a-z0-9-]+)": \{/gm)].map((m) => m[1]!);
    expect(ids.sort()).toEqual([...BEYS_DA_LEVA].sort());
    for (const id of ids) expect(existsSync(join(RAIZ, `data/beys/${id}.ts`)), id).toBe(true);
  });

  it('o Sol Blaze e o Flash têm a fonte registrada nas receitas (glb pronto, o Flash com receita)', () => {
    expect(existsSync(join(RAIZ, 'data/beys/sol-blaze-v145as.ts'))).toBe(true);
    expect(existsSync(join(RAIZ, 'data/beys/flash-sagittario-230wd.ts'))).toBe(true);
    expect(RECEITAS).toMatch(/'flash-sagittario-230wd': \[\('imagem', 'FO_Sagittario0A_Mat-decal'/);
    expect(RECEITAS).toMatch(/Sol Blaze V145AS: SEM receita[^]*Sol_Blaze_V145AS/);
  });

  it('o PNG que a paleta e a receita pedem é o que o script de emblema grava', () => {
    const leone = ler('pipeline/cores/emblema_counter_leone.py');
    expect(PALETA_CORES_2).toContain('emb-counter-leone.png');
    expect(leone).toContain('emb-counter-leone.png');
    const rip = ler('pipeline/cores/emblema_rip.py');
    expect(RECEITAS).toContain('emb-sagittario-ii.png');
    expect(rip).toContain("'emb-sagittario-ii'");
    expect(rip).toContain('FO_Sagitario.png'); // a arte da Sagittario II do rip do Evolution (3DS), não redesenhada
  });

  it('a paleta junta por bey e por peça: o Counter Leone mantém mw-counter e cw-leone da leva-dump-combos', () => {
    const paleta = ler('pipeline/blender/paleta.py');
    expect(paleta).toContain('PALETA.setdefault(_bey, {}).setdefault(_peca, {}).update(_extra)');
    expect(paleta).not.toMatch(/PALETA\.update\(_AJUSTES_CORES_2\)/);
    const combos = ler('pipeline/blender/paleta_leva_dump_combos.py');
    expect(combos).toMatch(/"counter-leone-d125b": \{[^]*"mw-counter"[^]*"cw-leone"/);
    expect(PALETA_CORES_2).not.toMatch(/"mw-counter"|"cw-leone"/); // essas duas ficam onde estão
  });

  it('cada cor ou textura escolhida cita a fonte (Fandom ou foto) e os arquivos têm até 200 linhas', () => {
    // o comentário de cada bey vem ANTES da chave dele: o trecho que antecede cada uma das 5 chaves cita a Fandom
    const antes = PALETA_CORES_2.split(/^ {4}"[a-z0-9-]+": \{.*$/m).slice(0, BEYS_DA_LEVA.length);
    expect(antes.length).toBe(BEYS_DA_LEVA.length);
    for (const trecho of antes) expect(trecho).toMatch(/Fandom/);
    for (const rel of ['pipeline/blender/paleta_cores_2.py', 'pipeline/blender/paleta.py', 'pipeline/cores/receitas.py',
      'pipeline/cores/emblema_rip.py', 'pipeline/cores/emblema_counter_leone.py']) {
      expect(ler(rel).split('\n').length, rel).toBeLessThanOrEqual(200);
    }
  });
});
