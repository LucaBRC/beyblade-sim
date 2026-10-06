// claude---(replay-tela) F9 salva a rodada: a função de salvar (destino injetado) e a rota do app desktop (pasta temporária)
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import { salvarRodada, type DestinoReplay } from '../../src/tools/visao/salvar-rodada.ts';
import { rodarReplay, primeiraDivergencia, type Replay } from '../../src/tools/replay.ts';

const { criarResposta } = createRequire(import.meta.url)('../../electron/protocolo.cjs');
const dados = await carregarDadosNode();

function rodada(ticks: number) {
  const ctx = criarContexto(dados), r = novaRodada(ctx, 'storm-pegasus-105rf', 'rock-leone-145wb', 19);
  while (r.mundo.tick < ticks) avancar(r, ctx);
  return r;
}

describe('salvarRodada (F9)', () => {
  it('manda o nome e o replay da rodada ao destino, e o arquivo reproduz a rodada', async () => {
    const guardado: { nome: string; replay: Replay }[] = [];
    const destino: DestinoReplay = { gravar: async (nome, replay) => { guardado.push({ nome, replay }); return `/pasta/${nome}`; } };
    const msg = await salvarRodada(rodada(1500), destino);
    expect(msg).toContain('replay salvo: /pasta/rodada-storm-pegasus-105rf-rock-leone-145wb-s19-t1500.json (1500 ticks)');
    const rep = JSON.parse(JSON.stringify(guardado[0]!.replay)) as Replay;
    expect(primeiraDivergencia(rep.hashes, rodarReplay(rep, dados))).toBeNull();
  });
  it('rodada que não andou, sem gravação ou destino que falha: mensagem, nunca exceção', async () => {
    const ok: DestinoReplay = { gravar: async () => 'x' };
    expect(await salvarRodada(rodada(0), ok)).toContain('ainda não andou');
    expect(await salvarRodada(undefined, ok)).toContain('não tem gravação');
    expect(await salvarRodada(rodada(10), { gravar: async () => { throw new Error('disco cheio'); } })).toBe('replay NÃO salvo: disco cheio');
  });
});

describe('rota /__replays/salvar do app', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'replays-'));
  const pedir = (corpo: unknown, extra: Record<string, string> = {}, destino: string | null = pasta, caminho = '/__replays/salvar') =>
    criarResposta(pasta, () => undefined, null, null, destino)(
      new Request(`app://beyblade${caminho}`, { method: 'POST', headers: { 'content-type': 'application/json', ...extra }, body: JSON.stringify(corpo) })
    );
  it('grava o JSON em <saída>/replays/ e recusa nome de caminho, origem de fora e o que não é replay', async () => {
    const replay = JSON.parse(JSON.stringify((await import('../../src/tools/visao/rodada-replay.ts')).replayDaRodada(rodada(300)))) as Replay;
    const r = await pedir({ nome: 'rodada-a.json', replay });
    expect(r.status).toBe(200);
    expect(JSON.parse(readFileSync(join(pasta, 'rodada-a.json'), 'utf8'))).toEqual(replay);
    expect((await pedir({ nome: '../fora.json', replay })).status).toBe(422);
    expect((await pedir({ nome: 'a/b.json', replay })).status).toBe(422);
    expect((await pedir({ nome: 'x.json', replay: { beys: [] } })).status).toBe(422);
    expect((await pedir({ nome: 'y.json', replay }, { origin: 'https://x.org' })).status).toBe(403);
    expect((await pedir({ nome: 'y.json', replay }, {}, null)).status).toBe(501);
    expect(readdirSync(pasta)).toEqual(['rodada-a.json']);
    expect(existsSync(join(pasta, '..', 'fora.json'))).toBe(false);
    rmSync(pasta, { recursive: true, force: true });
  });
});
