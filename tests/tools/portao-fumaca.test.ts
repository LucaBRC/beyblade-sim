// claude---(testes-camadas)
// A fumaça fixa do L0 (portao --rapido, src/tools/portao/camadas.ts): os arquivos e replays existem (um nome trocado esvaziaria o L0 em silêncio),
// e nada dela é da camada pesada nem dos replays de família (que o replays.test.ts não roda).
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARQUIVO_REPLAYS, FUMACA_REPLAYS, FUMACA_SIM, LIMITE_TOCADOS, escolherTocados } from '../../src/tools/portao/camadas.ts';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));

describe('fumaça do L0 (portao --rapido)', () => {
  it('cada arquivo de tests/sim da fumaça existe, é comum e é de tests/sim', () => {
    expect(FUMACA_SIM.length).toBeGreaterThanOrEqual(4);
    for (const f of FUMACA_SIM) {
      expect(existsSync(join(RAIZ, f)), f).toBe(true);
      expect(f, f).toMatch(/^tests\/sim\/[\w-]+\.test\.ts$/);
      expect(f, f).not.toContain('.pesado.');
    }
  });

  it('inclui as invariantes de energia (macio, manifold, atrito) e a conservação do arcade', () => {
    for (const f of ['macio-energia', 'manifold-energia', 'atrito-energia', 'arcade-conservar']) {
      expect(FUMACA_SIM, f).toContain(`tests/sim/${f}.test.ts`);
    }
  });

  it('1 ou 2 replays curtos, que o replays.test.ts roda pelo nome (REPLAYS_SO; arquivo .json fora da família) e têm 20 000 ticks ou menos', () => {
    expect(FUMACA_REPLAYS.length).toBeGreaterThanOrEqual(1);
    expect(FUMACA_REPLAYS.length).toBeLessThanOrEqual(2);
    expect(readFileSync(join(RAIZ, ARQUIVO_REPLAYS), 'utf8')).toContain('REPLAYS_SO'); // o gancho que o portão usa para rodar só estes
    const jsons = readdirSync(join(RAIZ, 'tests/replays')).filter((f) => f.endsWith('.json'));
    for (const r of FUMACA_REPLAYS) {
      expect(jsons, r).toContain(r);
      expect(r, r).not.toMatch(/^familia-/);
      expect((JSON.parse(readFileSync(join(RAIZ, 'tests/replays', r), 'utf8')) as { ticks: number }).ticks, r).toBeLessThanOrEqual(20_000);
    }
  });
});

describe('L0: quantos testes tocados pelo diff entram (o teto dos 3 min)', () => {
  const muitos = Array.from({ length: LIMITE_TOCADOS + 1 }, (_, i) => `tests/sim/t${i}.test.ts`);

  it('até o teto: roda todos os tocados, sem aviso', () => {
    expect(escolherTocados([], false)).toEqual({ rodar: [], aviso: null });
    expect(escolherTocados(muitos.slice(0, LIMITE_TOCADOS), false)).toEqual({ rodar: muitos.slice(0, LIMITE_TOCADOS), aviso: null });
  });

  it('acima do teto (uma linha em src/sim escolhe 139): só a fumaça, e o aviso diz quantos e como rodar todos', () => {
    const e = escolherTocados(muitos, false);
    expect(e.rodar).toEqual([]);
    expect(e.aviso).toContain(`${muitos.length} arquivos de teste`);
    expect(e.aviso).toContain('--todos-tocados');
  });

  it('--todos-tocados roda todos, mesmo acima do teto; não deu para listar: só a fumaça, com aviso', () => {
    expect(escolherTocados(muitos, true)).toEqual({ rodar: muitos, aviso: null });
    expect(escolherTocados(null, false)).toMatchObject({ rodar: [], aviso: expect.stringContaining('não deu para listar') });
  });
});
