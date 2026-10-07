// claude---(slot-teste)
// A trava de slot (src/tools/fila/slot.ts) contra diretórios temporários, nunca os cadeados reais: dois pegam e o terceiro espera, dois processos
// de verdade disputando um slot, dono morto liberando (e o roubo do cadeado dele por rename, sem levar o de um dono vivo), o portão normal parando a fila,
// RAM baixa esperando COM os cadeados na mão (nada de inanição) e reprovando no teto soltando tudo, cadeado órfão velho, 3 slots por BEY_SLOTS.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { lerDono, tentar, tirarDoCaminho } from '../../src/tools/fila/fila.ts';
import type { Dono } from '../../src/tools/fila/fila.ts';
import { pegarSlots } from '../../src/tools/fila/slot.ts';
import type { ModoDeTeste, Pedido } from '../../src/tools/fila/slot.ts';

const DA_RAIZ = (f: string): string => pathToFileURL(join(fileURLToPath(new URL('../../', import.meta.url)), f)).href;
const SLOT_TS = DA_RAIZ('src/tools/fila/slot.ts'), FILA_TS = DA_RAIZ('src/tools/fila/fila.ts');
let raiz = '';
beforeEach(() => { raiz = mkdtempSync(join(tmpdir(), 'slot-teste-')); });
afterEach(() => { rmSync(raiz, { recursive: true, force: true }); });

const dono = (oque: string): Dono => ({ pid: process.pid, onde: raiz, oque, desde: 'agora' });
const pedido = (modo: ModoDeTeste, extra: Partial<Pedido> = {}): Pedido =>
  ({ raiz, modo, dono: dono(modo), tetoMs: 300, intervaloMs: 20, ramLivreMB: () => 99_999, ...extra });
const nomes = (cadeados: readonly string[]): string[] => cadeados.map((c) => c.split(/[\\/]/).pop()!);
/** O que o portão (e o pacote) seguram: a medição e os SLOTS_MAX cadeados, qualquer que seja o BEY_SLOTS. */
const TUDO = ['.fila-medicao', '.slot-teste-1', '.slot-teste-2', '.slot-teste-3'];
const dorme = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
const pega = async (modo: ModoDeTeste, extra: Partial<Pedido> = {}) => {
  const r = await pegarSlots(pedido(modo, extra));
  if (!r.ok) throw new Error(r.motivo);
  return r.posse;
};
/** O pid de um processo que já saiu (dono morto). */
const pidMorto = (): number => spawnSync(process.execPath, ['-e', '']).pid!;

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

  it('o portão normal pega a medição e todos os slots (os 3 cadeados): o --rapido espera, e o medir.ts não entra', async () => {
    const n = await pega('normal');
    expect(nomes(n.cadeados).sort()).toEqual(TUDO);
    expect((await pegarSlots(pedido('rapido'))).ok).toBe(false);
    expect(tentar(join(raiz, '.fila-medicao'), dono('medir'))?.oque).toBe('normal');
    n.liberar();
    expect(readdirSync(raiz)).toEqual([]);
    (await pega('rapido')).liberar();
  });

  it('o portão normal que espera segura a medição e os slots livres: o --rapido que chega depois não passa à frente', async () => {
    const a = await pega('rapido'); // pegou o slot 1
    const normal = pegarSlots(pedido('normal', { tetoMs: 5000 }));
    await dorme(150);
    expect(readdirSync(raiz).sort()).toEqual(TUDO); // o slot 1 é do rapido, o resto é dele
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
/** Dois filhos chamam tentar() no mesmo instante (espera ativa até `quando`); quem pega fica vivo `segura` ms, para o outro ver o dono vivo. */
const disputa = (cadeado: string, quando: number, segura: number): string => `
  import { tentar } from ${JSON.stringify(FILA_TS)};
  while (Date.now() < ${quando}) { /* espera ativa: os dois largam juntos */ }
  const d = tentar(${JSON.stringify(cadeado)}, { pid: process.pid, onde: 'filho', oque: 'filho', desde: 'agora' });
  console.log(d === null ? 'PEGOU' : 'NAO');
  if (d === null) await new Promise((x) => setTimeout(x, ${segura}));`;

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

  it('dois processos que chegam juntos a um cadeado de dono morto: exatamente um fica com ele, várias rodadas', async () => {
    const c = join(raiz, '.slot-teste-1');
    for (let rodada = 0; rodada < 6; rodada++) {
      mkdirSync(c);
      writeFileSync(join(c, 'dono.json'), JSON.stringify({ pid: pidMorto(), onde: raiz, oque: 'morto', desde: 'ontem' }));
      const quando = Date.now() + 700;
      const [x, y] = [filho(disputa(c, quando, 1200)), filho(disputa(c, quando, 1200))];
      expect((await Promise.all([x.saida, y.saida])).sort(), `rodada ${rodada}`).toEqual(['NAO', 'PEGOU']);
      rmSync(c, { recursive: true, force: true });
      for (const lixo of readdirSync(raiz)) rmSync(join(raiz, lixo), { recursive: true, force: true }); // restos de roubo, se houver
    }
  }, 60_000);
});

describe('roubo do cadeado de dono morto (rename atômico)', () => {
  const comDono = (nome: string, pid: number): string => {
    const c = join(raiz, nome);
    mkdirSync(c);
    writeFileSync(join(c, 'dono.json'), JSON.stringify({ pid, onde: raiz, oque: 'x', desde: 'antes' }));
    return c;
  };

  it('dono morto: o cadeado sai do caminho e não sobra lixo', () => {
    const morto = pidMorto();
    const c = comDono('.slot-teste-1', morto);
    expect(tirarDoCaminho(c, morto)).toBe(true);
    expect(readdirSync(raiz)).toEqual([]);
  });

  it('o cadeado novo de um dono vivo, que chegou entre a leitura e o rename, é devolvido intacto (não se apaga o que não é do morto)', () => {
    const c = comDono('.slot-teste-1', process.pid); // o dono vivo já refez o cadeado
    expect(tirarDoCaminho(c, pidMorto())).toBe(false);
    expect(lerDono(c)?.pid).toBe(process.pid);
    expect(readdirSync(raiz)).toEqual(['.slot-teste-1']);
  });

  it('cadeado que já sumiu (outro o tirou antes): nada a fazer, sem erro', () => {
    expect(tirarDoCaminho(join(raiz, '.slot-teste-1'), pidMorto())).toBe(false);
  });

  it('cadeado sem dono.json: novo (alguém o está criando agora) volta, mesmo quando o que se esperava era um dono morto; órfão com mais de 2 h sai', () => {
    const c = join(raiz, '.slot-teste-1');
    mkdirSync(c);
    expect(tirarDoCaminho(c, pidMorto())).toBe(false); // o cadeado do morto tinha dono.json: este é de outro, em criação
    expect(tirarDoCaminho(c, undefined)).toBe(false); // órfão novo
    expect(existsSync(c)).toBe(true);
    const velho = (Date.now() - 3 * 3_600_000) / 1000;
    utimesSync(c, velho, velho);
    expect(tirarDoCaminho(c, undefined)).toBe(true);
    expect(readdirSync(raiz)).toEqual([]);
  });
});

describe('RAM livre: primeiro a exclusividade, depois a RAM, com os cadeados na mão', () => {
  it('RAM baixa até o teto: o --rapido segura o slot enquanto espera (diz qual) e, vencido o teto, solta tudo e reprova', async () => {
    const avisos: string[] = [];
    const r = await pegarSlots(pedido('rapido', { ramLivreMB: () => 1000, avisar: (m) => avisos.push(m) }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivo).toMatch(/teto de .* min vencido: RAM livre 1000 MB, o modo rapido pede 3000 MB; segurando \.slot-teste-1; nada foi rodado/);
    expect(avisos).toEqual(['RAM livre 1000 MB, o modo rapido pede 3000 MB; segurando .slot-teste-1']); // avisa uma vez, não a cada tentativa
    expect(readdirSync(raiz)).toEqual([]);
  });

  it('a RAM oscila a cada amostra e o aviso não se repete a cada tick (o número muda, o motivo é o mesmo)', async () => {
    let n = 0;
    const avisos: string[] = [];
    await pegarSlots(pedido('rapido', { ramLivreMB: () => 1000 + (n++ % 7), avisar: (m) => avisos.push(m) }));
    expect(n).toBeGreaterThan(3);
    expect(avisos).toHaveLength(1);
  });

  it('RAM baixa até o teto com o portão normal: pega a medição e todos os slots mesmo assim, espera segurando e solta TUDO no teto', async () => {
    const r = await pegarSlots(pedido('normal', { ramLivreMB: () => 1000 }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivo).toContain('o modo normal pede 3000 MB; segurando .fila-medicao + .slot-teste-3 + .slot-teste-2 + .slot-teste-1');
    expect(readdirSync(raiz)).toEqual([]);
  });

  it('com os cadeados na mão e a RAM baixa, o portão aguarda: ninguém entra na frente, e a RAM subindo o libera', async () => {
    let ram = 1000;
    const p = pegarSlots(pedido('normal', { tetoMs: 5000, ramLivreMB: () => ram }));
    await dorme(150);
    expect(readdirSync(raiz).sort()).toEqual(TUDO);
    expect((await pegarSlots(pedido('rapido'))).ok).toBe(false); // mesmo com RAM de sobra para ele
    ram = 4000;
    const r = await p;
    expect(r.ok).toBe(true);
    if (r.ok) r.posse.liberar();
    expect(readdirSync(raiz)).toEqual([]);
  });

  it('a inanição: --rapido no slot 1, RAM baixa, o portão segura a medição e o slot 2, um 2º --rapido não entra, a RAM sobe e o portão roda', async () => {
    let ram = 1000;
    const a = await pega('rapido'); // entrou antes, com RAM
    const portao = pegarSlots(pedido('normal', { tetoMs: 8000, ramLivreMB: () => ram }));
    await dorme(150);
    expect(readdirSync(raiz).sort()).toEqual(TUDO); // o slot 1 é do rapido, o resto é do portão
    expect((await pegarSlots(pedido('rapido'))).ok).toBe(false); // o 2º --rapido, com RAM de sobra, não passa à frente
    a.liberar();
    await dorme(150);
    expect(readdirSync(raiz).sort()).toEqual(TUDO); // agora o slot 1 também é do portão, que ainda espera a RAM
    expect((await pegarSlots(pedido('rapido'))).ok).toBe(false);
    ram = 4000;
    const r = await portao;
    expect(r.ok).toBe(true);
    if (r.ok) { expect(nomes(r.posse.cadeados).sort()).toEqual(TUDO); r.posse.liberar(); }
  });

  it('a RAM sobe no meio da espera: passa', async () => {
    let n = 0;
    const p = await pega('rapido', { tetoMs: 5000, ramLivreMB: () => (++n < 4 ? 1000 : 4000) });
    expect(n).toBeGreaterThanOrEqual(4);
    p.liberar();
  });

  it('o piso é um só: com 3000 MB passam o --rapido e o portão normal; com 2999, nenhum dos dois (e nenhum deixa cadeado)', async () => {
    (await pega('rapido', { ramLivreMB: () => 3000 })).liberar();
    (await pega('normal', { ramLivreMB: () => 3000 })).liberar();
    for (const m of ['rapido', 'normal'] as const) {
      const r = await pegarSlots(pedido(m, { ramLivreMB: () => 2999 }));
      expect(r.ok, m).toBe(false);
      if (!r.ok) expect(r.motivo, m).toContain('pede 3000 MB');
    }
    expect(readdirSync(raiz)).toEqual([]);
  });

  it('RAM que não é número espera (e segura) em vez de rodar às cegas', async () => {
    const r = await pegarSlots(pedido('rapido', { ramLivreMB: () => Number.NaN }));
    expect(r.ok).toBe(false);
  });
});

describe('3 slots (BEY_SLOTS=3, só o maestro)', () => {
  it('três --rapido cabem, o quarto espera; o portão normal pega os 3 e a medição', async () => {
    const tres = [await pega('rapido', { nSlots: 3 }), await pega('rapido', { nSlots: 3 }), await pega('rapido', { nSlots: 3 })];
    expect(tres.flatMap((p) => nomes(p.cadeados)).sort()).toEqual(['.slot-teste-1', '.slot-teste-2', '.slot-teste-3']);
    expect((await pegarSlots(pedido('rapido', { nSlots: 3 }))).ok).toBe(false);
    for (const p of tres) p.liberar();
    const n = await pega('normal', { nSlots: 3 });
    expect(nomes(n.cadeados).sort()).toEqual(TUDO);
    n.liberar();
    expect(readdirSync(raiz)).toEqual([]);
  });

  it('quem pega todos pega SEMPRE os 3, mesmo sem BEY_SLOTS: o --rapido de BEY_SLOTS=3 segura o slot 3 e o portão espera por ele', async () => {
    const [a, b, c] = [await pega('rapido', { nSlots: 3 }), await pega('rapido', { nSlots: 3 }), await pega('rapido', { nSlots: 3 })];
    expect(nomes(c.cadeados)).toEqual(['.slot-teste-3']);
    a.liberar(); b.liberar();
    const portao = await pegarSlots(pedido('normal')); // o ambiente dele não tem BEY_SLOTS: o padrão (2) valeria só para o --rapido
    expect(portao.ok).toBe(false);
    if (!portao.ok) expect(portao.motivo).toContain('esperando .slot-teste-3');
    expect(readdirSync(raiz)).toEqual(['.slot-teste-3']); // vencido o teto, o portão soltou a medição; o slot do agente continua dele
    c.liberar();
    (await pega('normal')).liberar();
    expect(readdirSync(raiz)).toEqual([]);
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
