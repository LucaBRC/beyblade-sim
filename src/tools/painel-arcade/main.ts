// claude---(janela-arcade)
// A janela dos botões arcade: abre em outra aba ou monitor (tecla J na batalha, ou /src/tools/painel-arcade/) e fala com a
// batalha (/src/tools/visao/) pelo BroadcastChannel 'beyblade-arcade' (precisa da mesma origem: o mesmo host e porta).
// Ao abrir, pede o estado; a batalha responde e manda de novo a cada lançamento. Os sliders saem do catálogo
// (modelo.ts), os textos de textos.ts, os cartões de data/beys (tipo oficial) com foto do .glb (visao/fotos-beys.ts).
import { carregarDadosNavegador } from '../../content/dados-navegador.ts';
import { listarParametros } from '../../content/parametros.ts';
import { fotografarBeys } from '../visao/fotos-beys.ts';
import { Cartoes } from './cartoes.ts';
import type { Lado } from './cartoes.ts';
import { comDica, ligarDicas } from './dica.ts';
import { agruparPorTipo, botoesArcade } from './modelo.ts';
import * as P from './protocolo.ts';
import type { Mensagem } from './protocolo.ts';
import { Sliders } from './sliders.ts';
import { DICAS_BOTOES } from './textos.ts';

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const dados = carregarDadosNavegador();
if (dados.erros.length > 0) console.warn('dados com erro:\n' + dados.erros.join('\n'));
const nomeDe = (id: string): string => dados.beys.get(id)?.nome ?? id;
const ids = [...dados.beys.keys()].sort();

ligarDicas($('dica'));
const canal = new BroadcastChannel(P.CANAL_ARCADE);
const enviar = (m: Mensagem): void => canal.postMessage(m);
const status = $('status');
const conexao = $('conexao');
const dizer = (texto: string): void => { status.textContent = texto; };

const sliders = new Sliders($('sliders'), botoesArcade(listarParametros(dados)), (chave, si) => {
  enviar(P.mudar(chave, si));
  dizer('vale na próxima rodada: Relançar ou Repetir semente');
});

// o par que a janela conhece: o da batalha (pelo estado) ou, antes dele, os dois primeiros da lista, como a batalha abre
const par: [string, string] = [ids[0] ?? '', ids[1] ?? ids[0] ?? ''];
let replay = false;
const cartoes = new Cartoes($('beys'), agruparPorTipo(dados.beys.values()), (id: string, lado: Lado) => {
  if (replay) return dizer('a batalha está num replay: o par não muda');
  par[lado] = id;
  cartoes.marcar(par[0], par[1]);
  enviar(P.trocarPar(par[0], par[1]));
});
cartoes.marcar(par[0], par[1]);

let fisicaPura = false;
const botao = (id: string, dica: string, acao: () => void): HTMLButtonElement => {
  const b = comDica($<HTMLButtonElement>(id), dica);
  b.addEventListener('click', acao);
  return b;
};
botao('relancar', DICAS_BOTOES.relancar, () => enviar(P.relancar()));
botao('repetir', DICAS_BOTOES.repetir, () => enviar(P.repetir()));
// claude---(janela-arcade) sem batalha conectada não manda; sem resposta em 8 s, diz em vez de ficar em "salvando…"
let esperaSalvar: ReturnType<typeof setTimeout> | undefined;
botao('salvar', DICAS_BOTOES.salvar, () => {
  if (!conectada) return dizer('não salvou: a batalha não está conectada (abra /src/tools/visao/ no mesmo endereço e aperte J)');
  dizer('salvando…');
  enviar(P.salvar());
  clearTimeout(esperaSalvar);
  esperaSalvar = setTimeout(() => dizer('a batalha não respondeu em 8 s: confira se ela está aberta e se o npm run dev está de pé'), 8000);
});
const botaoPura = botao('fisica-pura', DICAS_BOTOES.fisicaPura, () => {
  fisicaPura = !fisicaPura;
  botaoPura.classList.toggle('ligado', fisicaPura);
  enviar(P.fisicaPura(fisicaPura));
  dizer(`física pura ${fisicaPura ? 'ligada' : 'desligada'}: vale na próxima rodada (Relançar ou Repetir semente)`);
});

let conectada = false;
canal.onmessage = (e: MessageEvent) => {
  const m = P.lerMensagem(e.data);
  if (!m) return;
  if (m.tipo === 'salvou') { clearTimeout(esperaSalvar); return dizer(m.texto); } // claude---(janela-arcade)
  if (m.tipo !== 'estado') return;
  conectada = true;
  replay = m.replay;
  par[0] = m.vermelho; par[1] = m.azul;
  cartoes.marcar(m.vermelho, m.azul);
  sliders.atualizar(m.valores, m.alterados);
  fisicaPura = m.fisicaPura;
  botaoPura.classList.toggle('ligado', fisicaPura);
  conexao.className = 'conexao ok';
  conexao.textContent = m.replay
    ? `batalha em replay (semente ${m.semente}): par e física pura não valem`
    : `batalha conectada · ${nomeDe(m.vermelho)} × ${nomeDe(m.azul)} · semente ${m.semente}${m.fisicaPuraNaRodada ? ' · física pura nesta rodada' : ''}`;
};

enviar(P.pedirEstado());
setTimeout(() => {
  if (conectada) return;
  conexao.className = 'conexao fora';
  conexao.textContent = 'batalha não está aberta: abra /src/tools/visao/ no mesmo endereço (npm run dev) e aperte J';
}, 1200);

// as fotos depois que a tela já está de pé: um renderer só, um bey por vez
void fotografarBeys(ids, (id, url) => cartoes.foto(id, url)).catch((e: unknown) => {
  console.warn(`fotos dos beys: ${e instanceof Error ? e.message : String(e)}`);
  for (const id of ids) cartoes.foto(id, null);
});
