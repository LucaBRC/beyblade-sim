// claude---(painel) // claude---(faxina)
// Os códigos HTTP do Salvar (continuação de painel-salvar.test.ts): servidor de verdade em localhost.
import { createServer } from 'node:http';
import type { Server } from 'node:http';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MAX_CORPO, tratarSalvar } from '../../src/tools/painel/rota-salvar.ts';
import { ALTURA, ARQ, FIXTURE, catalogo, meio, usarPasta } from './painel-salvar-base.ts';

const pasta = usarPasta();
const { arquivo } = pasta;

describe('os códigos HTTP do manipulador (servidor de verdade em localhost, sem o Vite)', () => {
  let servidor: Server;
  let url = '';
  const gravados: string[] = [];
  beforeEach(async () => {
    gravados.length = 0;
    servidor = createServer((req, res) => {
      void tratarSalvar(req, res, { raiz: pasta.raiz, catalogo: async () => catalogo, aoGravar: async (a) => { gravados.push(a); return 'teste'; } });
    });
    await new Promise<void>((ok) => servidor.listen(0, '127.0.0.1', ok));
    url = `http://127.0.0.1:${(servidor.address() as { port: number }).port}/`;
  });
  afterEach(async () => { await new Promise<void>((ok) => servidor.close(() => ok())); });

  const pedir = async (init: RequestInit): Promise<{ status: number; corpo: { ok: boolean; erro?: string; catalogo?: string } }> => {
    const r = await fetch(url, init);
    return { status: r.status, corpo: (await r.json()) as never };
  };
  const json = (corpo: string): RequestInit => ({ method: 'POST', headers: { 'content-type': 'application/json' }, body: corpo });

  it('200 grava e avisa o gancho; 422 recusa o pedido (faixa, chave, sem arquivo) sem gravar', async () => {
    const ok = await pedir(json(JSON.stringify({ chave: ALTURA, valor: meio(ALTURA) })));
    expect(ok).toMatchObject({ status: 200, corpo: { ok: true, catalogo: 'teste' } });
    expect(gravados).toEqual([`data/tuning/${ARQ}`]);
    const depois = arquivo();
    for (
      const pedido of [{ chave: ALTURA, valor: 1 }, { chave: 'x.y', valor: 1 }, { chave: 'fisica.restituicao', valor: 0.25 }, { chave: ALTURA, valor: -0.002 }]
    ) {
      const r = await pedir(json(JSON.stringify(pedido)));
      expect(r.status).toBe(422);
      expect(r.corpo.ok).toBe(false);
    }
    expect(gravados.length).toBe(1);
    expect(arquivo()).toBe(depois);
  });

  it('405 para o que não é POST; 415 para o que não é JSON', async () => {
    expect((await pedir({ method: 'GET' })).status).toBe(405);
    expect((await pedir({ method: 'PUT', headers: { 'content-type': 'application/json' }, body: '{}' })).status).toBe(405);
    expect((await pedir({ method: 'POST', headers: { 'content-type': 'text/plain' }, body: '{}' })).status).toBe(415);
  });

  it('400 com mensagem clara para JSON inválido, corpo que não é objeto e corpo grande demais (nunca 500)', async () => {
    for (const corpo of ['{nao e json', 'null', '42', '"texto"', '[1,2]', '[]']) {
      const r = await pedir(json(corpo));
      expect(r.status, corpo).toBe(400);
      expect(r.corpo.erro).toMatch(/JSON/);
    }
    const grande = await pedir(json(JSON.stringify({ chave: 'x'.repeat(MAX_CORPO + 10), valor: 1 })));
    expect(grande).toMatchObject({ status: 400, corpo: { ok: false, erro: expect.stringContaining('maior que') } });
    expect(gravados).toEqual([]);
    expect(arquivo()).toBe(FIXTURE);
  });

  it('objeto sem chave ou valor cai na validação (422), não em erro nosso', async () => {
    expect((await pedir(json('{}'))).status).toBe(422);
    expect((await pedir(json('{"chave":"' + ALTURA + '"}'))).status).toBe(422);
  });
});
