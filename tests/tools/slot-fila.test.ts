// claude---(slot-teste)
// A trava de slot (src/tools/fila/slot.ts) contra diretórios temporários, nunca os cadeados reais: dois pegam e o terceiro espera, dois processos
// de verdade disputando um slot, dono morto liberando, o portão normal parando a fila, RAM baixa esperando e reprovando no teto, cadeado órfão velho.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, utimesSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { tentar } from '../../src/tools/fila/fila.ts';
import type { Dono } from '../../src/tools/fila/fila.ts';
import { pegarSlots } from '../../src/tools/fila/slot.ts';
import type { ModoDeTeste, Pedido } from '../../src/tools/fila/slot.ts';

const SLOT_TS = pathToFileURL(join(fileURLToPath(new URL('../../', import.meta.url)), 'src/tools/fila/slot.ts')).href;
let raiz = '';
beforeEach(() => { raiz = mkdtempSync(join(tmpdir(), 'slot-teste-')); });
afterEach(() => { rmSync(raiz, { recursive: true, force: true }); });

const dono = (oque: string): Dono => ({ pid: process.pid, onde: raiz, oque, desde: 'agora' });
const pedido = (modo: ModoDeTeste, extra: Partial<Pedido> = {}): Pedido =>
  ({ raiz, modo, dono: dono(modo), tetoMs: 300, intervaloMs: 20, ramLivreMB: () => 99_999, ...extra });
const nomes = (cadeados: readonly string[]): string[] => cadeados.map((c) => c.split(/[\\/]/).pop()!);
const pega = async (modo: ModoDeTeste, extra: Partial<Pedido> = {}) => {
  const r = await pegarSlots(pedido(modo, extra));
  if (!r.ok) throw new Error(r.motivo);
  return r.posse;
};

describe('dois pegam e o terceiro espera', () => {
  it('dois --rapido pegam um slot cada; o terceiro espera, reprova no teto dizendo quem segura, e passa quando um solta', async () => {
    const a = await pega('rapido'), b = await pega('rapido');
    expect([...nomes(a.cadeados), ...nomes(b.cadeados)].sort()).toEqual(['.slot-teste-1', '.slot-teste-2']);
    const c = await pegarSlots(pedido('rapido'));
    expect(c.ok).toBe(false);
    if (!c.ok) {
      expect(c.motivo).toMatch(/teto de .* min vencido: todos os 2 slots de teste ocupados: rapido \(pid \d+/);
      expect(c.motivo).toContain('nada foi rodado');
    }
    a.liberar();
    const d = await pega('rapido');
    expect(nomes(d.cadeados)).toHaveLength(1);
    d.liberar(); b.liberar();
    expect(readdirSync(raiz)).toEqual([]);
  });

  it('o portão normal pega a medição e os 2 slots: o --rapido espera, e o medir.ts não entra', async () => {
    const n = await pega('normal');
    expect(nomes(n.cadeados).sort()).toEqual(['.fila-medicao', '.slot-teste-1', '.slot-teste-2']);
    expect((await pegarSlots(pedido('rapido'))).ok).toBe(false);
    expect(tentar(join(raiz, '.fila-medicao'), dono('medir'))?.oque).toBe('normal');
    n.liberar();
    expect(readdirSync(raiz)).toEqual([]);
    (await pega('rapido')).liberar();
  });

  it('o portão normal que espera segura a medição e o slot 2: o --rapido que chega depois não passa à frente', async () => {
    const a = await pega('rapido'); // pegou o slot 1
    const normal = pegarSlots(pedido('normal', { tetoMs: 5000 }));
    await new Promise((r) => setTimeout(r, 150));
    expect(readdirSync(raiz).sort()).toEqual(['.fila-medicao', '.slot-teste-1', '.slot-teste-2']); // o slot 1 é do rapido, o resto é dele
    expect((await pegarSlots(pedido('rapido'))).ok).toBe(false);
    a.liberar();
    const r = await normal;
    expect(r.ok).toBe(true);
    if (r.ok) r.posse.liberar();
  });
});

const filho = (codigo: string) => {
  const p = spawn(process.execPath, ['--input-type=module', '-e', codigo], { stdio: ['ignore', 'pipe', 'ignore'] });
  const saida = new Promise<string>((ok) => { let t = ''; p.stdout.on('data', (d: Buffer) => { t += d.toString(); }); p.on('close', () => ok(t.trim())); });
  const quando = (txt: string) => new Promise<void>((ok) => { p.stdout.on('data', (d: Buffer) => { if (d.toString().includes(txt)) ok(); }); });
  return { p, saida, quando };
};
const roteiro = (teto: number, segura: number): string => `
  import { pegarSlots } from ${JSON.stringify(SLOT_TS)};
  const r = await pegarSlots({ raiz: ${JSON.stringify(raiz)}, modo: 'rapido', nSlots: 1, tetoMs: ${teto}, intervaloMs: 20, ramLivreMB: () => 99999,
    dono: { pid: process.pid, onde: 'filho', oque: 'filho', desde: 'agora' } });
  console.log(r.ok ? 'PEGOU' : 'REPROVOU');
  if (r.ok) await new Promise((x) => setTimeout(x, ${segura}));`;

describe('processos de verdade', () => {
  it('dois processos disputando um slot: exatamente um pega e o outro reprova no teto', async () => {
    const [x, y] = [filho(roteiro(1500, 2500)), filho(roteiro(1500, 2500))];
    expect((await Promise.all([x.saida, y.saida])).sort()).toEqual(['PEGOU', 'REPROVOU']);
  }, 30_000);

  it('dono morto libera o slot: enquanto o processo vive o slot é dele; morto, o próximo pega', async () => {
    const f = filho(roteiro(1000, 60_000));
    await f.quando('PEGOU');
    expect((await pegarSlots(pedido('rapido', { nSlots: 1, tetoMs: 150 }))).ok).toBe(false);
    f.p.kill();
    await f.saida;
    const r = await pegarSlots(pedido('rapido', { nSlots: 1, tetoMs: 2000 }));
    expect(r.ok).toBe(true);
    if (r.ok) r.posse.liberar();
  }, 30_000);
});

describe('RAM livre', () => {
  it('RAM baixa: avisa, espera e reprova no teto sem pegar nenhum cadeado', async () => {
    const avisos: string[] = [];
    const r = await pegarSlots(pedido('rapido', { ramLivreMB: () => 1000, avisar: (m) => avisos.push(m) }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivo).toMatch(/teto de .* min vencido: RAM livre 1000 MB, o modo rapido pede 3000 MB; nada foi rodado/);
    expect(avisos).toEqual(['RAM livre 1000 MB, o modo rapido pede 3000 MB']); // avisa uma vez, não a cada tentativa
    expect(readdirSync(raiz)).toEqual([]);
  });

  it('a RAM sobe no meio da espera: passa', async () => {
    let n = 0;
    const p = await pega('rapido', { tetoMs: 5000, ramLivreMB: () => (++n < 4 ? 1000 : 4000) });
    expect(n).toBeGreaterThanOrEqual(4);
    p.liberar();
  });

  it('com 4500 MB um --rapido passa e o portão normal (6000 MB) não', async () => {
    (await pega('rapido', { ramLivreMB: () => 4500 })).liberar();
    const n = await pegarSlots(pedido('normal', { ramLivreMB: () => 4500 }));
    expect(n.ok).toBe(false);
    if (!n.ok) expect(n.motivo).toContain('pede 6000 MB');
  });
});

describe('cadeado sem dono.json', () => {
  it('novo, segura o slot; com mais de 2 h, é liberado', async () => {
    const c = join(raiz, '.slot-teste-1');
    mkdirSync(c);
    const novo = await pegarSlots(pedido('rapido', { nSlots: 1 }));
    expect(novo.ok).toBe(false);
    if (!novo.ok) expect(novo.motivo).toContain('cadeado sem dono.json');
    const velho = (Date.now() - 3 * 3_600_000) / 1000;
    utimesSync(c, velho, velho);
    const r = await pegarSlots(pedido('rapido', { nSlots: 1 }));
    expect(r.ok).toBe(true);
    if (r.ok) { expect(existsSync(join(c, 'dono.json'))).toBe(true); r.posse.liberar(); }
  });
});
