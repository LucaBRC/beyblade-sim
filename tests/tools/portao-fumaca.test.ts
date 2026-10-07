// claude---(testes-camadas)
// A fumaça fixa do L0 (portao --rapido, src/tools/portao/camadas.ts): os arquivos e replays existem (um nome trocado esvaziaria o L0 em silêncio),
// e nada dela é da camada pesada nem dos replays de família (que o replays.test.ts não roda).
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARQUIVO_REPLAYS, FUMACA_REPLAYS, FUMACA_SIM, LIMITE_TOCADOS, escolherTocados, veredito } from '../../src/tools/portao/camadas.ts';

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

  it('inclui as invariantes de energia (macio, manifold, atrito) e o dono de cada um dos 3 bugs de física da semana', () => {
    for (const f of ['macio-energia', 'manifold-energia', 'atrito-energia']) expect(FUMACA_SIM, f).toContain(`tests/sim/${f}.test.ts`);
    // crista radial virando tangencial, choque encostado pela velocidade do ponto, crista fora do hash: o L0 saía verde com os três (Crítico, passo 5)
    for (const f of ['crista-segura', 'choque-geometrico', 'hash-mesa-fila']) expect(FUMACA_SIM, f).toContain(`tests/sim/${f}.test.ts`);
  });

  it('não leva o arcade-conservar: ele testa um toggle desligado no padrão, não pega mutação e a opcoes-j o apaga', () => {
    expect(FUMACA_SIM.some((f) => f.includes('arcade-conservar'))).toBe(false);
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
    expect(escolherTocados([], false)).toEqual({ rodar: [], aviso: null, parcial: null });
    expect(escolherTocados(muitos.slice(0, LIMITE_TOCADOS), false))
      .toEqual({ rodar: muitos.slice(0, LIMITE_TOCADOS), aviso: null, parcial: null });
  });

  it('acima do teto (uma linha em src/sim escolhe 139): só a fumaça, e o aviso diz quantos e como rodar todos', () => {
    const e = escolherTocados(muitos, false);
    expect(e.rodar).toEqual([]);
    expect(e.aviso).toContain(`${muitos.length} arquivos de teste`);
    expect(e.aviso).toContain('--todos-tocados');
    expect(e.parcial).toBe(`${muitos.length} arquivos de teste tocados ficaram para o L1`);
  });

  it('--todos-tocados roda todos, mesmo acima do teto; não deu para listar: só a fumaça, com aviso', () => {
    expect(escolherTocados(muitos, true)).toEqual({ rodar: muitos, aviso: null, parcial: null });
    expect(escolherTocados(null, false)).toMatchObject({
      rodar: [], aviso: expect.stringContaining('não deu para listar'), parcial: expect.stringContaining('não foram listados'),
    });
  });
});

describe('a linha final do portão: um verde parcial do L0 não vira "passou"', () => {
  it('verde sem nada deixado para o L1: o de sempre', () => {
    expect(veredito('rapido', true, null)).toBe('portão rapido VERDE');
    expect(veredito('normal', true, null)).toBe('portão normal VERDE');
  });

  it('verde do L0 que cortou os tocados: diz quantos ficaram para o L1', () => {
    expect(veredito('rapido', true, '66 arquivos de teste tocados ficaram para o L1'))
      .toBe('portão rapido VERDE (parcial: 66 arquivos de teste tocados ficaram para o L1)');
  });

  it('vermelho fica vermelho, sem o parêntese', () => {
    expect(veredito('rapido', false, '66 arquivos de teste tocados ficaram para o L1')).toBe('portão rapido VERMELHO');
  });
});
