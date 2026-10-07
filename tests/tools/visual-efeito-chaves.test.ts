// claude---(ux-efeitos)
// As duas chaves de tela do efeito da batalha e da câmera orbital (`arcade.visual.efeito` e `arcade.visual.cameraOrbital`): padrão de hoje (efeito 0 =
// impacto arena por sigla, câmera ligada) em data/ e no catálogo, a faixa cobre o registro, a seção da J lista cada efeito com nome e descrição, valem em
// todo preset do canal e SEM efeito no hash (só desenho: o sim nunca as lê).
import { describe, expect, it } from 'vitest';
import { cameraOrbitalLigada, CHAVE_CAMERA_ORBITAL, CHAVE_EFEITO, efeitoEscolhido } from '../../src/content/efeito-ligado.ts';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { EM_TESTE, ligadoEm } from '../../src/tools/painel-arcade/em-teste.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import { textoDe } from '../../src/tools/painel-arcade/textos.ts';
import { CanalArcade } from '../../src/tools/visao/canal-arcade.ts';
import type { PainelDoCanal } from '../../src/tools/visao/canal-arcade.ts';
import { avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import { EFEITOS, INDICE_PADRAO, indiceDoValor } from '../../src/tools/visao/vfx/efeitos-lista.ts';
import { rodarReplay, primeiraDivergencia } from '../../src/tools/replay.ts';
import type { Replay } from '../../src/tools/replay.ts';
import { readFileSync } from 'node:fs';
import { reescreverTuning } from '../../src/tools/painel/tuning-texto.ts';
import { fileURLToPath } from 'node:url';

const dados = await carregarDadosNode();
const catalogo = listarParametros(dados);
const outras = { ...dados, tuning: { ...dados.tuning, [CHAVE_EFEITO]: 7, [CHAVE_CAMERA_ORBITAL]: 0 } };

describe('chaves de tela: efeito visual e câmera orbital', () => {
  it('o padrão de hoje: efeito 0 (o impacto arena, pela sigla) e câmera ligada; sem o grupo em data/, o mesmo', () => {
    expect(efeitoEscolhido(dados)).toBe(0);
    expect(EFEITOS[indiceDoValor(efeitoEscolhido(dados))]!.sigla).toBe('D');
    expect(cameraOrbitalLigada(dados)).toBe(true);
    expect(efeitoEscolhido(outras)).toBe(7);
    expect(cameraOrbitalLigada(outras)).toBe(false);
    expect(efeitoEscolhido({ ...dados, arcade: null })).toBe(0);
    expect(cameraOrbitalLigada({ ...dados, arcade: null })).toBe(true);
  });

  it('o Salvar da J acha as duas chaves no arquivo de tuning (uma por linha: foi o que a prova no navegador pegou)', () => {
    const texto = readFileSync(fileURLToPath(new URL('../../data/tuning/arcade.ts', import.meta.url)), 'utf8');
    for (const chave of [CHAVE_EFEITO, CHAVE_CAMERA_ORBITAL]) {
      const r = reescreverTuning(texto, chave, 0);
      expect(r, chave).toMatchObject({ ok: true });
    }
  });

  it('estão no catálogo (bloco arcade, usadas, no padrão) e a faixa do efeito cobre o registro inteiro', () => {
    const e = catalogo.find((p) => p.chave === CHAVE_EFEITO), c = catalogo.find((p) => p.chave === CHAVE_CAMERA_ORBITAL);
    expect(e).toMatchObject({ bloco: 'arcade', valor: 0, usada: true, faixa: { min: 0 } });
    expect(c).toMatchObject({ bloco: 'arcade', valor: 1, usada: true, faixa: { min: 0, max: 1 } });
    expect(e!.faixa!.max).toBeGreaterThanOrEqual(EFEITOS.length - 1);
    expect(e!.faixa!.max).toBeGreaterThanOrEqual(20); // folga para os efeitos que entrarem
  });

  it('a seção da J: uma opção por efeito com o nome e a descrição do registro, o padrão em 0, e a câmera como interruptor ligado', () => {
    const item = EM_TESTE.find((i) => i.chave === CHAVE_EFEITO)!, cam = EM_TESTE.find((i) => i.chave === CHAVE_CAMERA_ORBITAL)!;
    expect(item).toMatchObject({ grupo: 'visual', desligadoEm: 0 });
    expect(item.opcoes).toHaveLength(EFEITOS.length);
    for (const o of item.opcoes!) {
      const e = EFEITOS[indiceDoValor(o.valor)]!;
      expect(o.nome, e.titulo).toContain(e.titulo);
      expect(o.frase).toBe(e.descricao.replace(/\.$/, ''));
    }
    expect(item.opcoes!.find((o) => o.valor === 0)!.nome).toContain(EFEITOS[INDICE_PADRAO]!.titulo);
    expect(new Set(item.opcoes!.map((o) => o.valor)).size).toBe(EFEITOS.length);
    expect(cam).toMatchObject({ grupo: 'visual', ligar: 1, desligadoEm: 0 });
    expect([ligadoEm(cam, 1), ligadoEm(cam, 0)]).toEqual([true, false]); // ligada como hoje; o clique desliga
    for (const chave of [CHAVE_EFEITO, CHAVE_CAMERA_ORBITAL]) expect(textoDe(chave).nome, chave).not.toBe(chave);
  });

  it('a janela J muda as duas pelo F1 na Física pura e no Realista (sem trava)', async () => {
    const noF1 = new Map<string, number>();
    const painel: PainelDoCanal = {
      mudar: (k, v) => { noF1.set(k, v); return true; }, valorDe: (k) => noF1.get(k) ?? 0, alterada: (k) => noF1.has(k), salvar: async () => '',
      digitando: () => false
    };
    const enviadas: unknown[] = [];
    const c = new CanalArcade({ painel, ids: [...dados.beys.keys()].sort(), indices: [0, 1], lancar: () => {}, semente: () => 1, replay: () => false },
      dados, { postMessage: (m) => enviadas.push(m), onmessage: null }, null, catalogo);
    for (const preset of ['pura', 'realista'] as const) {
      for (const [chave, valor] of [[CHAVE_EFEITO, 5], [CHAVE_CAMERA_ORBITAL, 0]] as const) {
        noF1.clear();
        await c.tratar(P.preset(preset));
        await c.tratar(P.mudar(chave, valor));
        expect(noF1.get(chave), `${preset} ${chave}`).toBe(valor);
        const e = P.lerMensagem(enviadas.at(-1));
        if (e?.tipo === 'estado') expect(e.desligados).not.toContain(chave);
      }
    }
  });
});

describe('chaves de tela: o hash não muda', () => {
  it('a rodada com o efeito e a câmera mudados dá os mesmos hashes (3000 ticks) e os mesmos comandos de lançamento', () => {
    const a = novaRodada(criarContexto(dados), 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 11);
    const b = novaRodada(criarContexto(outras), 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 11);
    expect(b.mundo.fila).toEqual(a.mundo.fila);
    const ca = criarContexto(dados), cb = criarContexto(outras);
    for (let i = 0; i < 3000; i++) { avancar(a, ca); avancar(b, cb); }
    expect(a.gravacao!.hashes.length).toBe(3);
    expect(b.gravacao!.hashes).toEqual(a.gravacao!.hashes);
  });

  it('os replays de referência rodam com as duas chaves mudadas e batem os hashes gravados', () => {
    for (const nome of ['solo-pegasus.json', 'duelo-pegasus-ldrago.json', 'arcade-pegasus-libra.json']) {
      const replay = JSON.parse(readFileSync(fileURLToPath(new URL(`../replays/${nome}`, import.meta.url)), 'utf8')) as Replay;
      expect(primeiraDivergencia(replay.hashes, rodarReplay(replay, outras)), nome).toBeNull();
    }
  });
});
