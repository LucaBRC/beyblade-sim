// claude---(vfx-gemini-a)
// Testes da direção "Corte Metal Fight" e da lógica de onomatopeias do redesign.
import { describe, expect, it } from 'vitest';
import { CORTE_METAL_FIGHT } from '../../src/tools/visao/vfx/direcoes/corte-metal-fight.ts';
import { Particulas } from '../../src/tools/visao/vfx/direcoes/particulas.ts';
import { Pincel } from '../../src/tools/visao/vfx/direcoes/pincel.ts';
import type { Lance } from '../../src/tools/visao/vfx/direcoes/direcao.ts';
import { LimiteChamada } from '../../src/tools/visao/hud/chamada.ts';

function criarPincel() {
  const luz = new Particulas(500), mat = new Particulas(500), fre = new Particulas(500);
  return { p: new Pincel(luz, mat, fre), luz, mat, fre };
}

const lancePadrao: Lance = {
  x: 0.05, y: 0.01, z: 0, nx: 1, ny: 0, nz: 0, lado: 0,
  cor: [0.9, 0.2, 0.2], outra: [0.2, 0.4, 0.9],
  classe: 'metal', vel: 1.5, vx: 1, vz: 0, piso: 0,
};

describe('Corte Metal Fight (Direção 2)', () => {
  it('configuração de palco e fita sem bloom nem aura', () => {
    expect(CORTE_METAL_FIGHT.nome).toBe('Corte Metal Fight');
    expect(CORTE_METAL_FIGHT.sigla).toBe('CMF');
    expect(CORTE_METAL_FIGHT.palco.bloom).toBeNull(); // sem bloom
    expect(CORTE_METAL_FIGHT.fita?.aditiva).toBe(false); // anime cel não-aditivo
  });

  it('choque: leve e médio não dão tremor; forte e fortíssimo dão cortes e tremor contido', () => {
    const { p, mat, fre } = criarPincel();

    // Leve
    const tLeve = CORTE_METAL_FIGHT.choque(p, lancePadrao, 1);
    expect(tLeve).toBe(0);

    // Médio
    const tMedio = CORTE_METAL_FIGHT.choque(p, lancePadrao, 2);
    expect(tMedio).toBe(0);

    // Forte: corte branco, fragmentos, lascas no piso e tremor
    const nMatAntes = mat.n, nFreAntes = fre.n;
    const tForte = CORTE_METAL_FIGHT.choque(p, lancePadrao, 3);
    expect(tForte).toBeGreaterThan(0.001);
    expect(tForte).toBeLessThanOrEqual(0.002);
    expect(fre.n).toBeGreaterThan(nFreAntes); // lâminas no pool da frente
    expect(mat.n).toBeGreaterThan(nMatAntes); // fragmentos no pool de matéria

    // Fortíssimo: corte cruzado com lâminas e linhas
    const tFortissimo = CORTE_METAL_FIGHT.choque(p, lancePadrao, 4);
    expect(tFortissimo).toBeGreaterThan(tForte);
    expect(tFortissimo).toBeLessThanOrEqual(0.0035);
  });

  it('choque com borracha usa nuvens cel e retorno amortecido', () => {
    const { p } = criarPincel();
    const lanceBorracha: Lance = { ...lancePadrao, classe: 'borracha' };
    const tForte = CORTE_METAL_FIGHT.choque(p, lanceBorracha, 3);
    expect(tForte).toBeGreaterThan(0);
    expect(tForte).toBeLessThan(0.002);
  });

  it('rastro de voo no lançamento e sopro de poeira no pouso', () => {
    const { p, fre, mat } = criarPincel();

    // Voo com força total
    CORTE_METAL_FIGHT.voo(p, lancePadrao, 1, 0.016);
    expect(fre.n).toBeGreaterThan(0);

    // Voo esgotado (força 0)
    const nFre = fre.n;
    CORTE_METAL_FIGHT.voo(p, lancePadrao, 0, 0.016);
    expect(fre.n).toBe(nFre);

    // Pouso: sopro de nuvens e anel
    const nMat = mat.n;
    const tPouso = CORTE_METAL_FIGHT.pouso(p, lancePadrao);
    expect(mat.n).toBeGreaterThan(nMat);
    expect(tPouso).toBeGreaterThan(0);
    expect(tPouso).toBeLessThan(0.001);
  });

  it('ring out e sleep out com encenações distintas', () => {
    const { p, mat, fre } = criarPincel();

    // Ring out: explosão de poeira (45 nuvens), detritos (22), clarão e lâmina
    const tRing = CORTE_METAL_FIGHT.ringOut(p, lancePadrao);
    expect(tRing).toBeGreaterThan(0.003); // tremor expressivo de saída
    expect(mat.n).toBeGreaterThan(50); // nuvens + detritos
    expect(fre.n).toBeGreaterThan(0); // flash + lâmina

    // Sleep out: suave, sem detritos nem clarão, tremor zero
    mat.limpar(); fre.limpar();
    const tSleep = CORTE_METAL_FIGHT.parou(p, lancePadrao);
    expect(tSleep).toBe(0); // sem abalo na câmera
    expect(fre.n).toBe(0); // sem clarão violento
    expect(mat.n).toBeLessThan(10); // apenas arco e baforada suave de poeira
  });
});

describe('LimiteChamada para Corte Metal Fight', () => {
  it('limita chamada a cada 4 s e no máximo 3 por rodada', () => {
    const lim = new LimiteChamada();

    // 1ª chamada aos 1 s: OK
    expect(lim.pedir(1, 3, 4, 3)).toBe(true);

    // Tentativa aos 3 s: recusada (intervalo < 4 s)
    expect(lim.pedir(3, 3, 4, 3)).toBe(false);

    // 2ª chamada aos 5.1 s: OK
    expect(lim.pedir(5.1, 4, 4, 3)).toBe(true);

    // Tentativa aos 7 s: recusada
    expect(lim.pedir(7, 3, 4, 3)).toBe(false);

    // 3ª chamada aos 9.2 s: OK
    expect(lim.pedir(9.2, 3, 4, 3)).toBe(true);

    // 4ª chamada aos 14 s: recusada pelo teto de 3 por rodada
    expect(lim.pedir(14, 4, 4, 3)).toBe(false);

    // Nova rodada: contador reinicia
    lim.novaRodada();
    expect(lim.pedir(14.5, 3, 4, 3)).toBe(true);
  });
});
