// claude---(infra-agentes)
// Ferramentas do trabalho com vários agentes: carimbo, fila de medição e caminhos das trilhas.
import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readdirSync, symlinkSync, unlinkSync, lstatSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { carimbar, rotulo } from '../../src/tools/carimbo/carimbo.ts';
import { tentar, soltar, esperar, lerDono, vivo } from '../../src/tools/fila/fila.ts';
import { trilhaDe, nomeValido } from '../../src/tools/trilha/caminhos.ts';

const tmp = () => mkdtempSync(join(tmpdir(), 'bey-infra-'));
const dono = (pid: number, oque = 'teste') => ({ pid, onde: 'aqui', oque, desde: 'agora' });
const PID_MORTO = 2 ** 22 + 12345; // acima do maior pid comum no Windows e no Linux

describe('carimbo', () => {
  it('dá o hash curto do HEAD, o ramo e o rótulo com * quando sujo', () => {
    const c = carimbar();
    expect(c.commit).toMatch(/^[0-9a-f]{7,12}$/);
    expect(c.ramo.length).toBeGreaterThan(0);
    expect(rotulo({ ...c, sujo: true })).toBe(c.commit + '*');
    expect(rotulo({ ...c, sujo: false })).toBe(c.commit);
  });
});

describe('fila de medição', () => {
  it('um pega, o outro vê o dono; soltar libera', () => {
    const cad = join(tmp(), 'cadeado');
    expect(tentar(cad, dono(process.pid, 'a'))).toBeNull();
    expect(tentar(cad, dono(process.pid, 'b'))?.oque).toBe('a');
    soltar(cad, process.pid);
    expect(existsSync(cad)).toBe(false);
  });

  it('cadeado de dono morto é retomado', () => {
    expect(vivo(PID_MORTO)).toBe(false);
    const cad = join(tmp(), 'cadeado');
    expect(tentar(cad, dono(PID_MORTO, 'morto'))).toBeNull();
    expect(tentar(cad, dono(process.pid, 'novo'))).toBeNull();
    expect(lerDono(cad)?.oque).toBe('novo');
  });

  it('soltar não tira o cadeado de outro dono', () => {
    const cad = join(tmp(), 'cadeado');
    tentar(cad, dono(process.pid, 'meu'));
    soltar(cad, PID_MORTO);
    expect(lerDono(cad)?.oque).toBe('meu');
  });

  it('esperar respeita o teto quando o dono está vivo', async () => {
    const cad = join(tmp(), 'cadeado');
    tentar(cad, dono(process.pid, 'ocupado'));
    const t0 = Date.now();
    expect(await esperar(cad, dono(process.pid, 'eu'), 120, 50)).toBe(false);
    expect(Date.now() - t0).toBeLessThan(2000);
  });
});

describe('trilhas', () => {
  it('worktree em <pai>/wt/<nome>, branch trilha/<nome>, junction para o node_modules principal', () => {
    const t = trilhaDe(join('D:', 'beyblade', 'sim'), 'contensou');
    expect(t.pasta).toBe(join('D:', 'beyblade', 'wt', 'contensou'));
    expect(t.ramo).toBe('trilha/contensou');
    expect(t.alvo).toBe(join('D:', 'beyblade', 'sim', 'node_modules'));
    expect(nomeValido('Contensou')).toBe(false);
    expect(nomeValido('../fora')).toBe(false);
    expect(() => trilhaDe('x', 'a b')).toThrow();
  });

  it('tirar a junction (unlink) não apaga o conteúdo do alvo', () => {
    const base = tmp(), alvo = join(base, 'alvo'), link = join(base, 'link');
    mkdirSync(join(alvo, 'pacote'), { recursive: true });
    writeFileSync(join(alvo, 'pacote', 'index.js'), 'x');
    symlinkSync(alvo, link, 'junction');
    expect(lstatSync(link).isSymbolicLink()).toBe(true);
    expect(readdirSync(link)).toEqual(['pacote']);
    unlinkSync(link);
    expect(existsSync(link)).toBe(false);
    expect(readdirSync(join(alvo, 'pacote'))).toEqual(['index.js']);
  });
});
