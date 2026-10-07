// claude---(j-dom)
// Regressões do `EstadoJanela` depois do Salvar (a marca do pedido, a foto anti-corrida e a adoção do padrão do golpe salvo), com o `CanalArcade` real e
// o F1 real do lado da batalha (j-dom-harness.ts). ATENÇÃO ao escopo: quem liga `aoPedirSalvar` ao enviar e `aoSalvou` ao `salvou` é a J NOVA
// (nova/app.ts, nova/cabeca.ts); a J antiga (main.ts) não chama nenhuma das duas, e a marca NÃO foi acrescentada a ela. Aqui a ligação da J nova é
// emulada no teste, então isto prova o contrato do EstadoJanela, não a ligação de produção (a da J antiga está em j-dom-costura.test.ts). O outro
// sentido da corrida (desligar o próprio golpe) fica em j-golpes-padrao.
import { describe, expect, it, vi } from 'vitest';
import { EstadoJanela } from '../../src/tools/painel-arcade/estado-janela.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import type { Mensagem } from '../../src/tools/painel-arcade/protocolo.ts';
import { BLOQUEIO, BOTOES, CPU, INVESTIDA, PADROES, esperar, montarBatalha } from './j-dom-harness.ts';

vi.mock('../../src/content/parametros.ts', async () => {
  const { CATALOGO_MINI, BLOCOS_MINI } = await import('./j-dom-fixture.ts');
  const { unidadeDe } = await import('../../src/content/parametros-unidades.ts');
  return { listarParametros: () => CATALOGO_MINI, unidadeDe, BLOCOS: BLOCOS_MINI };
});

/** A J como a J nova a liga: `aoPedirSalvar` ao enviar o Salvar (`comMarca`) e `aoSalvou` quando chega o `salvou`; o estado vai ao EstadoJanela. */
function montarJNova() {
  const b = montarBatalha();
  const janela = new EstadoJanela(BOTOES, PADROES);
  const textos: string[] = [];
  b.pontaJ.onmessage = (e) => {
    const m = P.lerMensagem(e.data);
    if (!m) return;
    if (m.tipo === 'salvou') { textos.push(m.texto); janela.aoSalvou(); return; }
    if (m.tipo === 'estado') janela.receber(m);
  };
  const enviar = (ms: Mensagem[], comMarca = false): void => {
    for (const m of ms) { if (comMarca && m.tipo === 'salvar') janela.aoPedirSalvar(); b.pontaJ.postMessage(m); }
  };
  return { ...b, janela, textos, enviar };
}

describe('EstadoJanela depois do Salvar: padrão do golpe, corrida e segundo Salvar', () => {
  it('golpe mexido e salvo: o padrão passa a ser o salvo (sem marca de alterado)', async () => {
    const t = montarJNova();
    t.enviar([...t.janela.alternarEmTeste(INVESTIDA)]); await esperar();
    expect(t.janela.mudouDoPadrao(INVESTIDA.chave)).toBe(true); // mexido, ainda não salvo
    t.enviar([P.salvar(), P.pedirEstado()], true); await esperar();
    expect(t.janela.padroes[INVESTIDA.chave]).toBe(1);
    expect(t.janela.mudouDoPadrao(INVESTIDA.chave)).toBe(false);
  });

  it('corrida: o golpe mexido enquanto o Salvar grava não foi salvo e não vira padrão (a foto)', async () => {
    const t = montarJNova();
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

  it('segundo Salvar com valor novo: adota o novo; um `salvou` que a J não pediu entre os dois não adota nada', async () => {
    const t = montarJNova();
    t.enviar([...t.janela.alternarEmTeste(INVESTIDA)]); await esperar();
    t.enviar([P.salvar(), P.pedirEstado()], true); await esperar(); // 1º Salvar
    t.enviar([...t.janela.alternarEmTeste(CPU)]); await esperar(); // valor novo, só na janela (fora do painel F1, como todo golpe)
    t.salvouDeOutraOrigem('perfil salvo'); // a batalha responde outra coisa (Salvar no perfil, Padrão): a J não pediu o de disco
    t.enviar([P.pedirEstado()]); await esperar();
    expect(t.textos.at(-1)).toBe('perfil salvo');
    expect(t.janela.valores[CPU.chave]).toBe(1);
    expect(t.janela.padroes[CPU.chave]).toBe(0);
    expect(t.janela.mudouDoPadrao(CPU.chave)).toBe(true);
    t.enviar([P.salvar(), P.pedirEstado()], true); await esperar(); // 2º Salvar, agora com o valor novo
    expect(t.janela.padroes[CPU.chave]).toBe(1);
    expect(t.janela.padroes[INVESTIDA.chave]).toBe(1);
    expect(t.janela.mudouDoPadrao(CPU.chave)).toBe(false);
  });

  it('Salvar que falha no disco (o F1 não marca salvo): o padrão do golpe não muda', async () => {
    const t = montarJNova();
    t.falhar();
    t.enviar([...t.janela.alternarEmTeste(INVESTIDA)]); await esperar();
    t.enviar([P.salvar(), P.pedirEstado()], true); await esperar();
    expect(t.janela.padroes[INVESTIDA.chave]).toBe(0);
    expect(t.janela.mudouDoPadrao(INVESTIDA.chave)).toBe(true);
  });
});

describe('EstadoJanela: a marca do pedido sai com a resposta e com o timeout (sensível a `pediuSalvar`)', () => {
  it('um `salvou` de outra origem depois de um Salvar que falhou não adota o golpe: a marca saiu com a resposta do Salvar', async () => {
    const t = montarJNova();
    t.falhar();
    t.enviar([...t.janela.alternarEmTeste(INVESTIDA)]); await esperar();
    t.enviar([P.salvar(), P.pedirEstado()], true); await esperar(); // o Salvar responde, mas o F1 não gravou: o golpe segue alterado
    t.enviar([P.pedirEstado()]); await esperar(); // consome a marca da resposta (alterado: não adota)
    expect(t.janela.padroes[INVESTIDA.chave]).toBe(0);
    t.f1.marcarSalvo(INVESTIDA.chave); // o dono salvou pelo F1 (outra origem): a chave deixa de estar em `alterados` e o valor é o da foto
    t.salvouDeOutraOrigem('perfil salvo'); // o `salvou` que a J não pediu: só a marca velha o faria adotar
    t.enviar([P.pedirEstado()]); await esperar();
    expect(t.janela.valores[INVESTIDA.chave]).toBe(1);
    expect(t.janela.padroes[INVESTIDA.chave]).toBe(0); // sem a limpeza do `pediuSalvar` em aoSalvou ele viraria 1
    expect(t.janela.mudouDoPadrao(INVESTIDA.chave)).toBe(true);
  });

  it('Salvar que se perdeu (batalha fechada): o timeout (aoSalvarSemResposta) limpa a marca e o `salvou` seguinte não adota o golpe', async () => {
    const t = montarJNova();
    t.enviar([...t.janela.alternarEmTeste(INVESTIDA)]); await esperar();
    t.f1.mudar(INVESTIDA.chave, 1); // o golpe já está no F1 (como depois de um Salvar anterior que o levou), ainda alterado
    t.f1.marcarSalvo(INVESTIDA.chave); // e salvo: só a marca velha o faria adotar
    t.janela.aoPedirSalvar(); // a J marcou o pedido, mas a mensagem nunca chegou
    t.janela.aoSalvarSemResposta(); // o timer de 8 s do Salvar (da J nova)
    t.salvouDeOutraOrigem('perfil salvo');
    t.enviar([P.pedirEstado()]); await esperar();
    expect(t.janela.valores[INVESTIDA.chave]).toBe(1);
    expect(t.janela.padroes[INVESTIDA.chave]).toBe(0);
    expect(t.janela.mudouDoPadrao(INVESTIDA.chave)).toBe(true);
  });
});
