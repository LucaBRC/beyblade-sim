// claude---(oficina-tela)
// Combos salvos da Oficina (electron/combos.cjs): arquivo numa pasta temporária, nunca em D:\beyblade\app\dados. A rota do app
// (protocolo.cjs) e a do vite (plugin-combos.ts) passam pela mesma função.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { arquivoCombos, tratarPedidoOficina } from '../../src/tools/oficina/plugin-combos.ts';

const req = createRequire(import.meta.url);
const c = req('../../electron/combos.cjs');
const { criarResposta } = req('../../electron/protocolo.cjs');
const PECAS = { face: 'pegasus', clearWheel: 'pegasus', metalWheel: 'galaxy', track: 'w105', tip: 'r2f' };

let pasta = '', arq = '';
beforeEach(() => { pasta = mkdtempSync(join(tmpdir(), 'combos-')); arq = join(pasta, 'dados', 'combos-salvos.json'); });
afterEach(() => rmSync(pasta, { recursive: true, force: true }));

describe('arquivo de combos', () => {
  it('salvar, salvar de novo pelo nome (atualiza), renomear e apagar', () => {
    expect(c.lerCombos(arq).combos).toEqual([]);
    expect(c.idDoCombo('Pégaso Ç 2!')).toBe('combo-pegaso-c-2');
    const r = c.salvarCombo(arq, ' Meu Galaxy ', PECAS);
    expect(r).toMatchObject({ ok: true, combo: { id: 'combo-meu-galaxy', nome: 'Meu Galaxy', pecas: PECAS } });
    expect(c.salvarCombo(arq, 'meu galaxy', { ...PECAS, tip: 'rf' }).ok).toBe(true);
    expect(c.lerCombos(arq).combos).toHaveLength(1);
    expect(c.lerCombos(arq).combos[0].pecas.tip).toBe('rf');
    c.salvarCombo(arq, 'Outro', PECAS);
    expect(c.renomearCombo(arq, 'combo-outro', 'Meu Galaxy').ok).toBe(false); // o id novo já é de outro
    expect(c.renomearCombo(arq, 'combo-outro', 'Terceiro')).toMatchObject({ ok: true, combo: { id: 'combo-terceiro' } });
    expect(c.apagarCombo(arq, 'combo-meu-galaxy').ok).toBe(true);
    expect(c.lerCombos(arq).combos.map((x: { id: string }) => x.id)).toEqual(['combo-terceiro']);
    expect(c.apagarCombo(arq, 'combo-terceiro').ok).toBe(true);
    expect(existsSync(arq)).toBe(false);
    expect(existsSync(`${arq}.tmp`)).toBe(false);
  });

  it('recusa nome vazio e peça malformada; arquivo quebrado vira .invalido', () => {
    expect(c.salvarCombo(arq, '  ', PECAS).ok).toBe(false);
    expect(c.salvarCombo(arq, 'x', { ...PECAS, tip: '../etc' }).ok).toBe(false);
    expect(c.salvarCombo(arq, 'x', { face: 'a' }).ok).toBe(false);
    c.salvarCombo(arq, 'x', PECAS);
    writeFileSync(arq, '{quebrado', 'utf8');
    expect(c.lerCombos(arq).aviso).toMatch(/ilegível/);
    expect(c.salvarCombo(arq, 'y', PECAS).ok).toBe(true);
    expect(readFileSync(`${arq}.invalido`, 'utf8')).toBe('{quebrado');
  });
});

describe('rotas /__oficina', () => {
  it('app: salva e lista pela origem app://beyblade; outra origem 403', async () => {
    const responder = criarResposta(pasta, () => undefined, null, arq);
    const post = (origin: string) => responder(new Request('app://beyblade/__oficina/combos/salvar', {
      method: 'POST', headers: { 'content-type': 'application/json', origin }, body: JSON.stringify({ nome: 'App', pecas: PECAS }) }));
    expect((await post('https://mal.example')).status).toBe(403);
    expect((await post('app://beyblade')).status).toBe(200);
    const lista = await (await responder(new Request('app://beyblade/__oficina/combos'))).json();
    expect(lista.combos.map((x: { id: string }) => x.id)).toEqual(['combo-app']);
  });

  it('vite: o mesmo arquivo pela rota do plugin (BEYBLADE_COMBOS troca o caminho)', async () => {
    expect(arquivoCombos({})).toBe('D:/beyblade/app/dados/combos-salvos.json');
    expect(arquivoCombos({ BEYBLADE_COMBOS: arq })).toBe(arq);
    const srv = createServer((q, s) => { q.url = q.url!.replace('/__oficina', ''); void tratarPedidoOficina(q, s, c.tratarCombos, arq); });
    await new Promise<void>((ok) => srv.listen(0, '127.0.0.1', ok));
    const url = `http://127.0.0.1:${(srv.address() as AddressInfo).port}/__oficina/combos`;
    try {
      const r = await fetch(
        `${url}/salvar`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ nome: 'Dev', pecas: PECAS }) }
      );
      expect(r.status).toBe(200);
      expect((await (await fetch(url)).json()).combos[0].id).toBe('combo-dev');
    } finally { srv.close(); }
  });
});
