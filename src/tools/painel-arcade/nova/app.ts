// claude---(janela-j)
// A J nova (toggle `visao.janelaJ.nova`, toggle.ts): painel ao vivo (mockup C) com as intenções e a busca única do mockup B, o gráfico de cada
// ajuste, "Seu ajuste agora" e a aba Dev (o F1 inteiro). Fala com a batalha pelos mesmos canais da J de hoje ('beyblade-arcade': preset, relançar,
// par, salvar, perfil, as chaves arcade) e, para o resto do catálogo, pelo do F1/F2 ('beyblade-ajustes'). Um dono só do estado: o `EstadoJanela`.
import { carregarDadosNavegador } from '../../../content/dados-navegador.ts';
import { listarParametros } from '../../../content/parametros.ts';
import { CANAL_AJUSTES } from '../../ajustes/protocolo.ts';
import type { CanalMinimo } from '../../visao/canal-arcade-tipos.ts';
import { fotografarBeys } from '../../visao/fotos-beys.ts';
import { CartoesSensacao } from '../cartoes-sensacao.ts';
import { Cartoes } from '../cartoes.ts';
import type { Lado } from '../cartoes.ts';
import { ligarDicas } from '../dica.ts';
import { EmTeste } from '../em-teste-ui.ts';
import { EstadoJanela } from '../estado-janela.ts';
import { agruparPorTipo, botoesArcade } from '../modelo.ts';
import * as P from '../protocolo.ts';
import type { Mensagem } from '../protocolo.ts';
import { AbaDev } from './aba-dev.ts';
import { AbaExtras, quantosExtras } from './aba-extras.ts';
import { AbaFino } from './aba-fino.ts';
import { anotarBusca } from './anotar-busca.ts';
import { aplicarBusca } from './busca-ui.ts';
import { Cabeca } from './cabeca.ts';
import { CartaoFlutuante } from './cartao-flutuante.ts';
import { DevAcoes } from './dev-acoes.ts';
import { DevCanal } from './dev-canal.ts';
import { pastasDoDev } from './dev-modelo.ts';
import { CartoesIntencao } from './intencoes-ui.ts';
import { SeuAjusteUi } from './seu-ajuste-ui.ts';
import { todasMudancas } from './seu-ajuste.ts';

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const dados = carregarDadosNavegador();
if (dados.erros.length > 0) console.warn('dados com erro:\n' + dados.erros.join('\n'));
const catalogo = listarParametros(dados), ids = [...dados.beys.keys()].sort();
ligarDicas($('dica'));

const canal = new BroadcastChannel(P.CANAL_ARCADE);
const enviar = (m: Mensagem): void => { if (m.tipo === 'salvar') estado.aoPedirSalvar(); canal.postMessage(m); }; // claude---(j-golpes-padrao)
const botoes = botoesArcade(catalogo), doArcade = Object.fromEntries(botoes.map((s) => [s.chave, s.valorSi]));
const estado = new EstadoJanela(botoes, { arcade: doArcade, realista: { ...doArcade, ...dados.presetsArcade.get('realista')?.tuning }, pura: doArcade });
const dev = new DevCanal(new BroadcastChannel(CANAL_AJUSTES) as unknown as CanalMinimo, () => redesenhar());
const pastas = pastasDoDev(catalogo), controles = pastas.flatMap((p) => p.grupos.flatMap((g) => g.controles));
const mandar = (ms: Mensagem[]): void => {
  if (ms.some((m) => m.tipo === 'mudar')) cabeca.dizer('vale na próxima rodada: Relançar ou Repetir semente');
  for (const m of ms) enviar(m);
  redesenhar();
};
const acoes = new DevAcoes(estado, dev, mandar, controles);

const sensacoes = new CartoesSensacao($('sensacoes'), (s) => mandar(estado.aplicarSensacao(s)));
const intencoes = new CartoesIntencao($('intencoes'), estado, mandar);
const fino = new AbaFino($('aba-fino'), estado, mandar, new CartaoFlutuante($('fly')));
const extras = new AbaExtras($('aba-extras'), estado, mandar);
const teste = new EmTeste($('aba-teste'), estado, mandar);
const abaDev = new AbaDev($('aba-dev'), pastas, acoes, dev, () => enviar(P.relancar()), () => redesenhar());
// "Seu ajuste agora": chave da J volta pelo estado; as do resto do catálogo, pela aba Dev
const voltar = (k: string): void => { if (acoes.ehDaJ(k)) mandar(estado.voltar([k])); else acoes.voltar(k); redesenhar(); };
const seu = new SeuAjusteUi($('seu'), voltar, () => { acoes.descartarTudo(); mandar(estado.voltar(estado.sliders.map((s) => s.chave))); });
anotarBusca($('aba-extras')); anotarBusca($('aba-teste'));

// as fotos dos beys só quando a aba abre (um renderer WebGL a mais pesa na RAM)
const par: [string, string] = [ids[0] ?? '', ids[1] ?? ids[0] ?? '']; let replay = false, fotos = false;
const cartoes = new Cartoes($('beys'), agruparPorTipo(dados.beys.values()), (id: string, lado: Lado) => {
  if (replay) return cabeca.dizer('a batalha está num replay: o par não muda');
  par[lado] = id; cartoes.marcar(par[0], par[1]); enviar(P.trocarPar(par[0], par[1]));
});
cartoes.marcar(par[0], par[1]);
const fotografar = (): void => {
  if (fotos) return;
  fotos = true;
  void fotografarBeys(ids, (id, url) => cartoes.foto(id, url)).catch(() => { for (const id of ids) cartoes.foto(id, null); });
};

const cabeca: Cabeca = new Cabeca({
  estado, canal, enviar, nomeDeBey: (id) => dados.beys.get(id)?.nome ?? id, redesenhar: () => redesenhar(), nExtras: quantosExtras(estado),
  aoAba: (aba) => { if (aba === 'beys') fotografar(); },
  aoEstado: (m) => { replay = m.replay; par[0] = m.vermelho; par[1] = m.azul; cartoes.marcar(m.vermelho, m.azul); },
});
document.addEventListener('pointerup', () => { estado.arrastando = false; });

let ultimaBusca = '\u0000';
function redesenhar(): void {
  const { aba, busca } = cabeca, mudancas = todasMudancas(estado, acoes.mudancas());
  cabeca.desenhar(mudancas.length); // primeiro: quais painéis aparecem (o cartão flutuante só vale com o Fino à vista)
  sensacoes.atualizar(estado); intencoes.atualizar(estado); fino.atualizar(estado); extras.atualizar(estado); teste.atualizar(estado);
  seu.atualizar(mudancas);
  if (aba === 'dev') { if (busca !== ultimaBusca) abaDev.desenhar(busca); else abaDev.atualizar(); ultimaBusca = busca; }
  else if (busca !== '') cabeca.contar(['aba-intencoes', 'aba-fino', 'aba-extras', 'aba-teste'].reduce((n, id) => n + aplicarBusca($(id), busca), 0));
  else for (const id of ['aba-intencoes', 'aba-fino', 'aba-extras', 'aba-teste']) aplicarBusca($(id), '');
}
const params = new URLSearchParams(location.search);
if (params.get('aba')) cabeca.abrir(params.get('aba')!);
if (params.get('busca')) cabeca.buscar(params.get('busca')!);
redesenhar();
dev.pedir();
enviar(P.pedirEstado());
