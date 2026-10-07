// claude---(j-dom)
// A costura J antiga × batalha, sem DOM. A J é a de produção: `ligarCanalJanela` (src/tools/painel-arcade/ligacao-canal.ts), a MESMA função que o
// main.ts chama, com o `EstadoJanela` e o protocolo reais; o lado da batalha é o `CanalArcade` real com o F1 real (j-dom-harness.ts), ligados por canais
// de mentira que clonam a mensagem, e um relógio que o teste avança. Cobre: o que a J manda é o que a batalha aceita e aplica, o Salvar com e sem
// conexão, a espera de 8 s, a resposta tardia e os 1200 ms sem batalha. A marca/adoção do padrão do golpe NÃO é da J antiga: está em
// estado-janela-salvar.test.ts.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { EstadoJanela } from '../../src/tools/painel-arcade/estado-janela.ts';
import { TEXTOS_LIGACAO, ligarCanalJanela } from '../../src/tools/painel-arcade/ligacao-canal.ts';
import type { MensagemEstado } from '../../src/tools/painel-arcade/ligacao-canal.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import { BOTOES, CPU, INVESTIDA, PADROES, esperar, montarBatalha, relogioFalso } from './j-dom-harness.ts';

// os prazos de produção (ligacao-canal.ts), escritos aqui como regra: mudar um deles tem que avisar o teste
const OITO_S = 8000, MIL_E_DUZENTOS_MS = 1200;

// o catálogo da fixture pequena no lugar do `listarParametros(dados)` do jogo inteiro (o resto do CanalArcade é o real)
vi.mock('../../src/content/parametros.ts', async () => {
  const { CATALOGO_MINI, BLOCOS_MINI } = await import('./j-dom-fixture.ts');
  const { unidadeDe } = await import('../../src/content/parametros-unidades.ts');
  return { listarParametros: () => CATALOGO_MINI, unidadeDe, BLOCOS: BLOCOS_MINI };
});

function montarJ(opcoes: { batalha?: boolean } = {}) {
  const b = montarBatalha(opcoes);
  const estado = new EstadoJanela(BOTOES, PADROES);
  const relogio = relogioFalso();
  const textos: string[] = [];
  const chamadas = { desenhar: 0, antes: [] as MensagemEstado[], depois: 0, semBatalha: 0 };
  const ligacao = ligarCanalJanela({
    canal: b.pontaJ, estado, relogio, dizer: (t) => { textos.push(t); }, desenhar: () => { chamadas.desenhar++; },
    antesDoEstado: (m) => { chamadas.antes.push(m); }, depoisDoEstado: () => { chamadas.depois++; }, semBatalha: () => { chamadas.semBatalha++; },
  });
  /** abre a janela e deixa a batalha responder; os 1200 ms passam (conectada, então não avisa) */
  const conectar = async (): Promise<void> => { ligacao.iniciar(); await esperar(); relogio.avancar(MIL_E_DUZENTOS_MS); };
  return { ...b, estado, relogio, textos, chamadas, ligacao, conectar };
}

describe('J antiga × batalha (ligarCanalJanela): o que a J manda é o que a batalha aceita e aplica', () => {
  it('abrir pede o estado e a batalha responde: conectada, estado recebido, sem aviso de "batalha fechada"', async () => {
    const t = montarJ();
    t.f1.mudar('fisica.lancadorRpm', 450); // o que o F1 da batalha tem hoje
    expect(t.ligacao.conectada()).toBe(false);
    await t.conectar();
    expect(t.enviadas[0]).toEqual({ tipo: 'pedir-estado' });
    expect(t.ligacao.conectada()).toBe(true);
    expect(t.chamadas.antes).toHaveLength(1);
    expect(t.chamadas.depois).toBe(1);
    expect(t.estado.valores['fisica.lancadorRpm']).toBeCloseTo(450, 6); // o estado da batalha entrou no EstadoJanela (estado.receber)
    expect(t.chamadas.semBatalha).toBe(0);
  });

  it('mexer em golpes e Salvar: toda mensagem passa no protocolo, o golpe vale na batalha e o Salvar leva Investida e CPU ao F1', async () => {
    const t = montarJ();
    await t.conectar();
    t.ligacao.mandar([...t.estado.alternarEmTeste(INVESTIDA), ...t.estado.alternarEmTeste(CPU)]); await esperar();
    t.ligacao.salvar(); await esperar();
    expect(t.enviadas).toContainEqual({ tipo: 'mudar', chave: INVESTIDA.chave, valor: 1 });
    expect(t.enviadas).toContainEqual({ tipo: 'salvar' });
    for (const m of t.enviadas) expect(P.lerMensagem(structuredClone(m)), JSON.stringify(m)).toEqual(m); // a batalha lê exatamente o que a J mandou
    expect(t.batalha!.golpes().investida).toBe(true); // aplicou: a próxima rodada tem a Investida
    expect(t.pedidos.at(-1)).toEqual(expect.arrayContaining([INVESTIDA.chave, CPU.chave])); // o Salvar levou os golpes ao F1 (golpesAoPainel)
    expect(t.textos).toContain(TEXTOS_LIGACAO.mudou); // a J avisou que vale na próxima rodada
    expect(t.textos.at(-1)).toContain(INVESTIDA.chave); // e mostrou o `salvou` da batalha
    expect(t.chamadas.desenhar).toBeGreaterThan(0);
  });

  it('o main.ts da J antiga chama a ligação de produção e não tem outro caminho para o canal', () => {
    const fonte = readFileSync(new URL('../../src/tools/painel-arcade/main.ts', import.meta.url), 'utf8');
    expect(fonte).toContain('ligarCanalJanela({');
    expect(fonte).toContain('ligacao.salvar'); // o botão Salvar é o da ligação
    expect(fonte).toContain('ligacao.iniciar()');
    expect(fonte).not.toMatch(/canal\.(postMessage|onmessage)/); // nenhum envio ou receptor paralelo no main
  });
});

describe('J antiga: Salvar com e sem conexão, espera de 8 s e resposta tardia (relógio falso)', () => {
  it('Salvar sem conexão: avisa e não manda nada nem agenda espera', async () => {
    const t = montarJ();
    t.ligacao.salvar(); // a janela abriu e a batalha ainda não respondeu
    expect(t.textos).toEqual([TEXTOS_LIGACAO.semConexao]);
    await esperar();
    expect(t.enviadas.filter((m) => m.tipo === 'salvar')).toHaveLength(0);
    expect(t.relogio.pendentes()).toBe(0);
  });

  it('abrir sem batalha: passados 1200 ms a janela avisa; com batalha, nunca', async () => {
    const sem = montarJ({ batalha: false });
    sem.ligacao.iniciar(); await esperar();
    sem.relogio.avancar(MIL_E_DUZENTOS_MS - 1);
    expect(sem.chamadas.semBatalha).toBe(0);
    sem.relogio.avancar(1);
    expect(sem.chamadas.semBatalha).toBe(1);
    sem.ligacao.salvar();
    expect(sem.textos.at(-1)).toBe(TEXTOS_LIGACAO.semConexao); // e o Salvar segue travado
    const com = montarJ();
    await com.conectar(); com.relogio.avancar(60_000);
    expect(com.chamadas.semBatalha).toBe(0);
  });

  it('Salvar com conexão: manda o Salvar e a resposta cancela a espera (passar os 8 s não diz nada)', async () => {
    const t = montarJ();
    await t.conectar();
    t.ligacao.salvar();
    expect(t.textos.at(-1)).toBe(TEXTOS_LIGACAO.salvando);
    expect(t.relogio.pendentes()).toBe(1);
    await esperar();
    expect(t.enviadas.filter((m) => m.tipo === 'salvar')).toHaveLength(1);
    expect(t.textos.at(-1)).toMatch(/^salvou/);
    expect(t.relogio.pendentes()).toBe(0); // a espera foi cancelada pelo `salvou`
    t.relogio.avancar(OITO_S);
    expect(t.textos).not.toContain(TEXTOS_LIGACAO.semResposta);
  });

  it('a batalha não responde: aos 8 s (nem um ms antes) a janela diz que ela não respondeu; a resposta tardia ainda aparece', async () => {
    const t = montarJ();
    await t.conectar();
    t.fechar(); // o POST ao disco fica em voo: não há `salvou`
    t.ligacao.salvar(); await esperar();
    t.relogio.avancar(OITO_S - 1);
    expect(t.textos.at(-1)).toBe(TEXTOS_LIGACAO.salvando);
    t.relogio.avancar(1);
    expect(t.textos.at(-1)).toBe(TEXTOS_LIGACAO.semResposta);
    t.abrir(); await esperar(); // a resposta tardia
    expect(t.textos.at(-1)).toMatch(/^salvou/);
    t.relogio.avancar(OITO_S);
    expect(t.textos.filter((x) => x === TEXTOS_LIGACAO.semResposta)).toHaveLength(1); // e a espera não dispara de novo
  });

  it('dois Salvar seguidos: o segundo reagenda; só ele vale (8 s depois do último pedido)', async () => {
    const t = montarJ();
    await t.conectar();
    t.fechar();
    t.ligacao.salvar(); await esperar();
    t.relogio.avancar(5000);
    t.ligacao.salvar(); await esperar();
    expect(t.relogio.pendentes()).toBe(1);
    t.relogio.avancar(OITO_S - 1); // 13 s - 1 ms do 1º pedido, 8 s - 1 ms do 2º
    expect(t.textos).not.toContain(TEXTOS_LIGACAO.semResposta);
    t.relogio.avancar(1);
    expect(t.textos.filter((x) => x === TEXTOS_LIGACAO.semResposta)).toHaveLength(1);
  });
});
