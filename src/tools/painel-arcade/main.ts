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
import { Avancado } from './avancado.ts';
import { AjusteFino } from './ajuste-fino.ts';
import { EmTeste } from './em-teste-ui.ts';
import { CartoesSensacao } from './cartoes-sensacao.ts';
import { EstadoJanela } from './estado-janela.ts';
import { agruparPorTipo, botoesArcade } from './modelo.ts';
import * as P from './protocolo.ts';
import type { PresetBatalha } from './protocolo.ts';
import { DICAS_BOTOES } from './textos.ts';
import { linhaJanelaNova } from './nova/toggle-ui.ts'; // claude---(janela-j)
import { ligarCanalJanela } from './ligacao-canal.ts'; // claude---(j-dom)
import type { CanalJanela } from './ligacao-canal.ts';

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const dados = carregarDadosNavegador();
if (dados.erros.length > 0) console.warn('dados com erro:\n' + dados.erros.join('\n'));
const nomeDe = (id: string): string => dados.beys.get(id)?.nome ?? id;
const ids = [...dados.beys.keys()].sort();

ligarDicas($('dica'));
const canal = new BroadcastChannel(P.CANAL_ARCADE);
const status = $('status');
const conexao = $('conexao');
const dizer = (texto: string): void => { status.textContent = texto; };

// claude---(painel-b) o estado da janela como dado (estado-janela.ts) e as três vistas dele: sensações, ajuste fino e Avançado
const botoes = botoesArcade(listarParametros(dados));
const doArcade = Object.fromEntries(botoes.map((s) => [s.chave, s.valorSi]));
// claude---(realista-custom) o custom parte dos valores do Realista
const estado = new EstadoJanela(botoes, { arcade: doArcade, realista: { ...doArcade, ...dados.presetsArcade.get('realista')?.tuning }, pura: doArcade });
const desenhar = (): void => { emTeste.atualizar(estado); cartoesSensacao.atualizar(estado); ajuste.atualizar(estado); avancado.atualizar(estado); };
// claude---(j-dom) a ligação com o canal (enviar, mandar, o Salvar com a espera de 8 s, o que chega, o pedido de estado) mora em ligacao-canal.ts, que o teste
// da costura chama também; aqui ficam só os callbacks que mexem em tela
const relogio = { agendar: (f: () => void, ms: number): unknown => setTimeout(f, ms), cancelar: (id: unknown): void => clearTimeout(id as number | undefined) };
const ligacao = ligarCanalJanela({
  canal: canal as unknown as CanalJanela, estado, relogio, dizer, desenhar,
  antesDoEstado: (m) => { replay = m.replay; par[0] = m.vermelho; par[1] = m.azul; cartoes.marcar(m.vermelho, m.azul); },
  depoisDoEstado: (m) => {
    preset = estado.preset; // claude---(preset-realista)
    marcarPreset();
    desenhar();
    conexao.className = 'conexao ok';
    conexao.textContent = m.replay
      ? `batalha em replay (semente ${m.semente}): par e preset não valem`
      // claude---(preset-realista)
      : `batalha conectada · ${nomeDe(m.vermelho)} × ${nomeDe(m.azul)} · semente ${m.semente} · ${
        P.ROTULOS_PRESET[m.presetNaRodada ?? (m.fisicaPuraNaRodada ? 'pura' : 'arcade')]
      } nesta rodada`;
  },
  semBatalha: () => {
    conexao.className = 'conexao fora';
    conexao.textContent = 'batalha não está aberta: abra /src/tools/visao/ no mesmo endereço (npm run dev) e aperte J';
  },
});
const { enviar, mandar } = ligacao;
document.addEventListener('pointerup', () => { estado.arrastando = false; });
const emTeste = new EmTeste($('em-teste'), estado, mandar); // claude---(painel-b)
linhaJanelaNova($('em-teste')); // claude---(janela-j) a linha "J nova" do Em teste liga o toggle visao.janelaJ.nova
const cartoesSensacao = new CartoesSensacao($('sensacoes'), (s) => mandar(estado.aplicarSensacao(s)));
const ajuste = new AjusteFino($('ajuste'), estado, mandar);
const avancado = new Avancado($('avancado'), estado, mandar);
desenhar();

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

let preset: PresetBatalha = 'arcade'; // claude---(preset-realista) o da batalha (só ela guarda)
const botao = (id: string, dica: string, acao: () => void): HTMLButtonElement => {
  const b = comDica($<HTMLButtonElement>(id), dica);
  b.addEventListener('click', acao);
  return b;
};
botao('relancar', DICAS_BOTOES.relancar, () => enviar(P.relancar()));
botao('repetir', DICAS_BOTOES.repetir, () => enviar(P.repetir()));
botao('salvar', DICAS_BOTOES.salvar, ligacao.salvar); // claude---(j-dom) o Salvar (conexão e espera de 8 s) está em ligacao-canal.ts
// claude---(preset-realista) o seletor de preset (era o botão Física pura): vale na próxima rodada, e a batalha lembra
// claude---(realista-custom) o Restaurar padrão só com o custom ativo
const marcarPreset = (): void => {
  for (const p of P.PRESETS) {
    const b = $(`preset-${p}`); b.classList.toggle('ligado', p === preset); b.setAttribute('aria-checked', String(p === preset));
  } $('restaurar-custom').hidden = preset !== 'realista-custom';
};
for (const p of P.PRESETS) botao(`preset-${p}`, DICAS_BOTOES[p], () => {
  preset = p;
  marcarPreset();
  enviar(P.preset(p));
  // claude---(painel-j)
  dizer(
    `${P.ROTULOS_PRESET[p]}: vale na próxima rodada (Relançar ou Repetir semente)${
      p === 'realista'
        ? '\nno Realista os sliders partem dos valores do preset (data/presets-arcade.ts) e valem por cima dele; clicar em Realista de novo os devolve' : p
        === 'realista-custom'
        ? '\nno Realista custom o Salvar guarda só aqui (o Arcade, o Realista e o padrão do jogo não mudam); clicar de novo volta ao que você salvou' : ''
    }`
  );
});
marcarPreset();
// claude---(realista-custom) Restaurar padrão: apaga o salvo do custom e volta aos valores do Realista (a batalha responde com o texto)
botao(
  'restaurar-custom', DICAS_BOTOES.restaurarCustom,
  () => { if (confirm('Apagar o que você salvou no Realista custom e voltar aos valores do Realista?')) enviar(P.restaurarCustom()); }
);

// claude---(configs-livres) Salvar no perfil / Padrão do perfil: a batalha faz a conta (o preset é dela) e responde com o texto
botao('salvar-perfil', DICAS_BOTOES.salvarPerfil, () => { dizer('salvando no perfil…'); enviar(P.salvarPerfil()); });
botao('padrao-perfil', DICAS_BOTOES.padraoPerfil, () => {
  if (confirm(`Apagar o que foi salvo no perfil ${P.ROTULOS_PRESET[preset]} e voltar aos valores de fábrica dele?`)) enviar(P.padraoPerfil());
});

ligacao.iniciar(); // claude---(j-dom) pede o estado e, em 1200 ms sem batalha, avisa

// as fotos depois que a tela já está de pé: um renderer só, um bey por vez
void fotografarBeys(ids, (id, url) => cartoes.foto(id, url)).catch((e: unknown) => {
  console.warn(`fotos dos beys: ${e instanceof Error ? e.message : String(e)}`);
  for (const id of ids) cartoes.foto(id, null);
});
