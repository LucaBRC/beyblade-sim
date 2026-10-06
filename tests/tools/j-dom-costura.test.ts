// claude---(j-dom)
// A costura J antiga × batalha, sem DOM e sem dependência nova. As duas pontas são as de verdade, ligadas por um par de canais de mentira que clona a
// mensagem como o BroadcastChannel (structuredClone): do lado da J o `EstadoJanela` e o protocolo (`P.*`), que é o que o main.ts da J antiga manda e lê;
// do lado da batalha o `CanalArcade` real, com o F1 de verdade (`EstadoPainel`). Parte 1: o que a J antiga manda (mexer golpe, Salvar) é o que a batalha
// aceita e aplica. Parte 2: o `EstadoJanela` depois do Salvar (o padrão do golpe salvo), a corrida durante o Salvar (a foto) e o segundo Salvar.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { EstadoPainel } from '../../src/tools/painel/estado.ts';
import { EM_TESTE } from '../../src/tools/painel-arcade/em-teste.ts';
import { EstadoJanela } from '../../src/tools/painel-arcade/estado-janela.ts';
import { botoesArcade } from '../../src/tools/painel-arcade/modelo.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import type { Mensagem } from '../../src/tools/painel-arcade/protocolo.ts';
import type { GolpesLigados } from '../../src/tools/controles/controlador.ts';
import { CanalArcade } from '../../src/tools/visao/canal-arcade.ts';
import type { PainelDoCanal } from '../../src/tools/visao/canal-arcade.ts';
import type { CanalMinimo } from '../../src/tools/visao/canal-arcade-tipos.ts';

// o CanalArcade chama listarParametros(dados) a cada construção (~1 s com a máquina livre, 5 s com ela cheia): a mesma função real, uma vez só por `dados`
vi.mock('../../src/content/parametros.ts', async (original) => {
  const real = await original<typeof import('../../src/content/parametros.ts')>();
  const guarda = new WeakMap<object, ReturnType<typeof real.listarParametros>>();
  type Dados = Parameters<typeof real.listarParametros>[0];
  return { ...real, listarParametros: (d: Dados) => { if (!guarda.has(d)) guarda.set(d, real.listarParametros(d)); return guarda.get(d)!; } };
});
const dados = await carregarDadosNode();
const catalogo = listarParametros(dados), botoes = botoesArcade(catalogo), ids = [...dados.beys.keys()].sort();
const doArcade = Object.fromEntries(botoes.map((s) => [s.chave, s.valorSi]));
const padroes = { arcade: doArcade, realista: { ...doArcade, ...dados.presetsArcade.get('realista')?.tuning }, pura: doArcade };
const golpe = (id: string) => EM_TESTE.find((i) => i.id === id)!;
const [INVESTIDA, BLOQUEIO, CPU] = [golpe('investida'), golpe('bloqueio'), golpe('cpu')];
const solto = (): Promise<void> => new Promise((r) => { setImmediate(r); });
const esperar = async (): Promise<void> => { for (let i = 0; i < 8; i++) await solto(); };

/** J (EstadoJanela + protocolo) e batalha (CanalArcade + F1 de verdade) pelo par de canais; `salvar` do F1 fica atrás de um portão para a corrida. */
function montar() {
  const f1 = new EstadoPainel(catalogo, dados.tuning);
  const painelF: { ligados: GolpesLigados } = { ligados: { investida: false, bloqueio: false, desvio: false, cpu: false } };
  const pedidos: string[][] = [], enviadas: Mensagem[] = [], textos: string[] = [];
  let portao: Promise<void> = Promise.resolve(), abrir = (): void => {}, grava = true;
  const painel: PainelDoCanal = {
    mudar: (k, v) => f1.mudar(k, v), valorDe: (k) => f1.valorDe(k), alterada: (k) => f1.alterada(k), digitando: () => false,
    salvar: async (filtro = () => true) => {
      const ks = [...f1.pendentes().keys()].filter(filtro);
      pedidos.push(ks);
      await portao;
      if (grava) for (const k of ks) f1.marcarSalvo(k); // o POST deu certo: o F1 marca como salvo (antes do `salvou`)
      return `salvou ${ks.join(',')}`;
    },
  };
  const pontaJ: CanalMinimo = { onmessage: null, postMessage: () => {} }, pontaBatalha: CanalMinimo = { onmessage: null, postMessage: () => {} };
  pontaJ.postMessage = (m) => { const c = structuredClone(m); queueMicrotask(() => pontaBatalha.onmessage?.({ data: c })); };
  pontaBatalha.postMessage = (m) => { const c = structuredClone(m); queueMicrotask(() => pontaJ.onmessage?.({ data: c })); };
  const ligacao = { painel, ids, indices: [0, 1] as [number, number], lancar: () => {}, semente: () => 1, replay: () => false, golpes: () => painelF.ligados };
  const batalha = new CanalArcade(ligacao, dados, pontaBatalha, null);
  const janela = new EstadoJanela(botoes, padroes);
  // o que o main.ts da J antiga faz ao receber (lerMensagem → receber) mais o `aoSalvou` que a J nova liga no `salvou`
  pontaJ.onmessage = (e) => {
    const m = P.lerMensagem(e.data);
    if (!m) return;
    if (m.tipo === 'salvou') { textos.push(m.texto); janela.aoSalvou(); return; }
    if (m.tipo === 'estado') janela.receber(m);
  };
  /** `comMarca`: como o `enviar` do app da J nova (marca o pedido do Salvar); a J antiga manda a mensagem pura */
  const enviar = (ms: Mensagem[], comMarca = false): void => {
    for (const m of ms) { enviadas.push(m); if (comMarca && m.tipo === 'salvar') janela.aoPedirSalvar(); pontaJ.postMessage(m); }
  };
  const fechar = (): void => { portao = new Promise((r) => { abrir = r; }); };
  return { batalha, janela, f1, enviar, enviadas, pedidos, textos, fechar, abrir: () => abrir(), falhar: () => { grava = false; }, daBatalha: pontaBatalha };
}

describe('J antiga × batalha: o que a J manda é o que a batalha aceita e aplica', () => {
  it('mexer num golpe e Salvar: toda mensagem passa no protocolo, o golpe vale na batalha e o Salvar o leva ao F1', async () => {
    const t = montar();
    t.enviar([...t.janela.alternarEmTeste(INVESTIDA), P.salvar()]);
    await esperar();
    expect(t.enviadas).toContainEqual({ tipo: 'mudar', chave: INVESTIDA.chave, valor: 1 });
    expect(t.enviadas).toContainEqual({ tipo: 'salvar' });
    for (const m of t.enviadas) expect(P.lerMensagem(structuredClone(m)), JSON.stringify(m)).toEqual(m); // a batalha lê exatamente o que a J mandou
    expect(t.batalha.golpes().investida).toBe(true); // aplicou: a próxima rodada tem a Investida
    expect(t.pedidos.at(-1)).toContain(INVESTIDA.chave); // o Salvar levou o golpe ao F1 (golpesAoPainel + o filtro das chaves da J)
    expect(t.textos.at(-1)).toContain(INVESTIDA.chave); // e a J recebeu o `salvou`
    expect(t.janela.valores[INVESTIDA.chave]).toBe(1);
  });

  it('o main.ts da J antiga é essa ponta: o Salvar manda P.salvar() e o que chega passa por lerMensagem e estado.receber', () => {
    const fonte = readFileSync(new URL('../../src/tools/painel-arcade/main.ts', import.meta.url), 'utf8');
    expect(fonte).toContain('enviar(P.salvar())');
    expect(fonte).toContain('P.lerMensagem(e.data)');
    expect(fonte).toContain('estado.receber(m)');
    // mexer num golpe: o Em teste chama mandar([...alternarEmTeste]), que manda cada mensagem como está
    expect(fonte).toMatch(/const mandar = \(ms: Mensagem\[\]\): void => \{[\s\S]*?for \(const m of ms\) enviar\(m\);/);
  });
});

describe('EstadoJanela depois do Salvar: padrão do golpe, corrida e segundo Salvar', () => {
  it('golpe mexido e salvo: o padrão passa a ser o salvo (sem marca de alterado)', async () => {
    const t = montar();
    t.enviar([...t.janela.alternarEmTeste(INVESTIDA)]); await esperar();
    expect(t.janela.mudouDoPadrao(INVESTIDA.chave)).toBe(true); // mexido, ainda não salvo
    t.enviar([P.salvar(), P.pedirEstado()], true); await esperar();
    expect(t.janela.padroes[INVESTIDA.chave]).toBe(1);
    expect(t.janela.mudouDoPadrao(INVESTIDA.chave)).toBe(false);
  });

  it('corrida: o golpe mexido enquanto o Salvar grava não foi salvo e não vira padrão (a foto)', async () => {
    const t = montar();
    t.enviar([...t.janela.alternarEmTeste(INVESTIDA)]); await esperar();
    t.fechar(); // o POST ao disco fica em voo
    t.enviar([P.salvar()], true); await esperar();
    t.enviar([...t.janela.alternarEmTeste(BLOQUEIO)]); await esperar(); // o dono mexe em outro golpe durante o Salvar
    t.abrir(); await esperar();
    t.enviar([P.pedirEstado()]); await esperar();
    expect(t.janela.padroes[INVESTIDA.chave]).toBe(1); // estava ligado no pedido e foi salvo
    expect(t.janela.valores[BLOQUEIO.chave]).toBe(1);
    expect(t.janela.padroes[BLOQUEIO.chave]).toBe(0); // ligado depois do pedido: segue alterado
    expect(t.janela.mudouDoPadrao(BLOQUEIO.chave)).toBe(true);
  });

  it('segundo Salvar com valor novo: adota o novo; um `salvou` que a J não pediu entre os dois não adota nada (sem marca velha)', async () => {
    const t = montar();
    t.enviar([...t.janela.alternarEmTeste(INVESTIDA)]); await esperar();
    t.enviar([P.salvar(), P.pedirEstado()], true); await esperar(); // 1º Salvar
    t.enviar([...t.janela.alternarEmTeste(CPU)]); await esperar(); // valor novo, só na janela (fora do painel F1, como todo golpe)
    t.daBatalha.postMessage(P.salvou('perfil salvo')); // a batalha responde outra coisa (Salvar no perfil, Padrão): a J não pediu o de disco
    t.enviar([P.pedirEstado()]); await esperar();
    expect(t.textos.at(-1)).toBe('perfil salvo');
    expect(t.janela.valores[CPU.chave]).toBe(1);
    expect(t.janela.padroes[CPU.chave]).toBe(0); // a marca do 1º Salvar não sobrou para adotar o CPU
    expect(t.janela.mudouDoPadrao(CPU.chave)).toBe(true);
    t.enviar([P.salvar(), P.pedirEstado()], true); await esperar(); // 2º Salvar, agora com o valor novo
    expect(t.janela.padroes[CPU.chave]).toBe(1);
    expect(t.janela.padroes[INVESTIDA.chave]).toBe(1);
    expect(t.janela.mudouDoPadrao(CPU.chave)).toBe(false);
  });

  it('Salvar que se perdeu (batalha fechada) e o timeout de 8 s limpam a marca: o `salvou` seguinte não adota o golpe', async () => {
    const t = montar();
    t.enviar([...t.janela.alternarEmTeste(INVESTIDA)]); await esperar();
    t.janela.aoPedirSalvar(); // a J marcou o pedido, mas a mensagem nunca chegou
    t.janela.aoSalvarSemResposta(); // o timer de 8 s do Salvar
    t.daBatalha.postMessage(P.salvou('perfil salvo'));
    t.enviar([P.pedirEstado()]); await esperar();
    expect(t.janela.padroes[INVESTIDA.chave]).toBe(0);
    expect(t.janela.mudouDoPadrao(INVESTIDA.chave)).toBe(true);
  });

  it('Salvar que falha no disco (o F1 não marca salvo): o padrão do golpe não muda', async () => {
    const t = montar();
    t.falhar();
    t.enviar([...t.janela.alternarEmTeste(INVESTIDA)]); await esperar();
    t.enviar([P.salvar(), P.pedirEstado()], true); await esperar();
    expect(t.janela.padroes[INVESTIDA.chave]).toBe(0);
    expect(t.janela.mudouDoPadrao(INVESTIDA.chave)).toBe(true);
  });
});
