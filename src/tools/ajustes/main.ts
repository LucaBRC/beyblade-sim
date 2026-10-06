// claude---(ajustes)
// A janela de ajustes do dono (mockup Ajustes C, etapa 1): abre com F2 na batalha, ou em /src/tools/ajustes/ no mesmo
// endereço. Os itens saem do catálogo (listarParametros com o tuning de DISCO: o "salvo"); o valor em uso vem da batalha
// pelo canal 'beyblade-ajustes'. Relançar, par e física pura usam o canal da janela J ('beyblade-arcade'). Os perfis
// gravam pela rota do Vite (POST /__painel/perfil). URL: ?aba=<id>, ?busca=<texto>, ?item=<chave> (capturas).
import { carregarDadosNavegador } from '../../content/dados-navegador.ts';
import { listarParametros } from '../../content/parametros.ts';
import * as PA from '../painel-arcade/protocolo.ts';
import { abaPorId } from './abas.ts';
import { buscar } from './busca.ts';
import { desenharConteudo } from './conteudo.ts';
import { EstadoJanela } from './estado-janela.ts';
import type { Acoes } from './estado-janela.ts';
import { desenharInspetor } from './inspetor.ts';
import { arquivosDoTuning, montarItens } from './itens.ts';
import { exportar, importar } from './perfis.ts';
import { desenharPerfis } from './perfis-vista.ts';
import * as P from './protocolo.ts';
import { restaurarVarios } from './restaurar.ts';
import { desenharRodape } from './rodape.ts';
import { gravarNoServidor } from './servidor.ts';
import { desenharAbas, desenharChips, desenharPerfilTopo, desenharResultados } from './topo.ts';

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const dados = carregarDadosNavegador();
if (dados.erros.length > 0) console.warn('dados com erro:\n' + dados.erros.join('\n'));
const pecas = { faces: dados.faces, clearWheels: dados.clearWheels, metalWheels: dados.metalWheels, tracks: dados.tracks } as const;
const nomes = (tipo: string, id: string): string | undefined => {
  if (tipo === 'peca') { const [mapa = '', p = ''] = id.split(':'); return pecas[mapa as keyof typeof pecas]?.get(p)?.nome; }
  // claude---(soleira-ajuste) o arena aparece pelo nome
  return tipo === 'bey' ? dados.beys.get(
    id
  )?.nome : tipo === 'ponta' ? dados.tips.get(id)?.nome : tipo === 'lab' ? dados.laboratorios.get(id)?.nome ?? dados.estadios.get(id)?.nome : undefined;
};
const itens = montarItens(listarParametros(dados), nomes, arquivosDoTuning(import.meta.glob('/data/tuning/*.ts', { eager: true })));
const beys = [...dados.beys.values()].map((b) => ({ id: b.id, nome: b.nome })).sort((a, b) => (a.nome < b.nome ? -1 : 1));
const ids = [...dados.beys.keys()].sort();
const nomeDe = (id: string): string => dados.beys.get(id)?.nome ?? id;
const j = new EstadoJanela(itens, dados.perfis, dados.perfilAtivo, [ids[0] ?? '', ids[1] ?? ids[0] ?? '']);

const url = new URLSearchParams(location.search);
if (abaPorId(url.get('aba') ?? '')) j.aba = abaPorId(url.get('aba')!)!.id;
j.consulta = url.get('busca') ?? '';
if (j.porChave.has(url.get('item') ?? '')) j.selecionado = url.get('item');

const ajustes = new BroadcastChannel(P.CANAL_AJUSTES);
const arcade = new BroadcastChannel(PA.CANAL_ARCADE);
const enviar = (m: P.Mensagem): void => ajustes.postMessage(m);
const dizer = (t: string): void => { j.mensagem = t; desenhar(); };
const busca = $<HTMLInputElement>('busca');
busca.value = j.consulta;

function desenhar(): void {
  desenharAbas($('abas'), j, acoes);
  desenharChips($('chips'), j, acoes);
  desenharPerfilTopo($('perfil-topo'), j);
  desenharResultados($('resultados'), j, acoes);
  desenharConteudo($('conteudo'), j, acoes, beys);
  desenharInspetor($('inspetor'), j, acoes);
  desenharPerfis($('perfis'), j, acoes);
  desenharRodape($('rodape'), j, acoes, nomeDe);
}

const semBatalha = (): boolean => {
  if (!j.conectada) dizer('a batalha não está conectada: abra /src/tools/visao/ no mesmo endereço e aperte F2'); return !j.conectada;
};

const acoes: Acoes = {
  irAba: (id) => { j.aba = id; $('conteudo').scrollTop = 0; desenhar(); },
  selecionar: (chave) => { j.selecionado = chave; j.consulta = ''; busca.value = ''; desenhar(); },
  mudar: (valores) => {
    if (j.replay) return dizer('a batalha está num replay: nada muda');
    for (const [k, v] of Object.entries(valores)) j.valores.set(k, v);
    enviar(P.mudar(valores));
    const n = Object.keys(valores).length;
    dizer(n === 0 ? 'nada a mudar' : `${n} valor${n > 1 ? 'es' : ''} mudado${n > 1 ? 's' : ''}: vale na próxima rodada (R ou Relançar)`);
  },
  restaurar: (lista, sentido) => acoes.mudar(restaurarVarios(lista, sentido, (k) => j.atual(k))),
  tecla: (code) => { if (!semBatalha()) { enviar(P.tecla(code)); dizer(`tecla ${P.TECLAS[code] ?? code} apertada na batalha`); } },
  relancar: (repetir) => { if (!semBatalha()) arcade.postMessage(repetir ? PA.repetir() : PA.relancar()); },
  par: (v, a) => { j.par = [v, a]; if (!semBatalha()) arcade.postMessage(PA.trocarPar(v, a)); },
  fisicaPura: () => { if (!semBatalha()) arcade.postMessage(PA.fisicaPura(!j.fisicaPura)); },
  salvarDisco: () => {
    const chaves = j.salvaveisPendentes();
    if (semBatalha()) return;
    if (chaves.length === 0) return dizer('nada para o disco: só salva o que tem linha em data/tuning/ e foi mexido (o resto vai num perfil)');
    dizer('salvando no disco…');
    enviar(P.salvar(chaves));
  },
  descartar: () => acoes.mudar(Object.fromEntries([...j.pendentes].flatMap((k) => { const b = j.base(k); return b === undefined ? [] : [[k, b]]; }))),
  buscar: (texto) => { j.consulta = texto; desenhar(); },
  filtro: (nome) => {
    const f = j.filtros;
    const et = new Set(f.etiquetas);
    if (nome === 'alterados') j.filtros = { ...f, soAlterados: !f.soAlterados };
    else if (nome === 'salvaveis') j.filtros = { ...f, soSalvaveis: !f.soSalvaveis };
    else { if (et.has(nome)) et.delete(nome); else et.add(nome); j.filtros = { ...f, etiquetas: et }; }
    desenhar();
  },
  verPerfil: (nome) => { j.perfilVisto = nome; desenhar(); },
  carregarPerfil: (nome) => void carregar(nome),
  salvarPerfil: (nome) => void salvarPerfil(nome),
  exportarPerfil: () => {
    const nome = j.perfilVisto ?? j.perfilBatalha ?? 'em-uso';
    const valores = j.perfilVisto ? j.perfis.get(j.perfilVisto) ?? {} : Object.fromEntries(j.alterados().map((i) => [i.chave, j.atual(i.chave)!]));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([exportar(nome, valores)], { type: 'application/json' }));
    a.download = `perfil-${nome}.json`;
    a.click();
    dizer(`exportado perfil-${nome}.json (${Object.keys(valores).length} chaves)`);
  },
  importarPerfil: () => $<HTMLInputElement>('arquivo-importar').click(),
};

async function carregar(nome: string | null): Promise<void> {
  const r = await gravarNoServidor({ acao: 'ativar', nome });
  if (!r.ok) return dizer(`não ativou: ${r.erro}`);
  enviar(P.perfil(nome, nome ? j.perfis.get(nome) ?? {} : {}));
  j.perfilBatalha = nome;
  dizer(nome ? `perfil ${nome} em uso: vale na próxima rodada (R)` : 'sem perfil: só o salvo, na próxima rodada (R)');
}

async function salvarPerfil(nome: string): Promise<void> {
  if (nome === '') return dizer('dê um nome ao perfil (seção Perfis, à direita)');
  const valores = Object.fromEntries(j.itens.filter((i) => i.faixa && j.alterado(i.chave)).map((i) => [i.chave, j.atual(i.chave)!]));
  const r = await gravarNoServidor({ acao: 'gravar', nome, valores });
  if (!r.ok) return dizer(`não gravou o perfil: ${r.erro}`);
  j.perfis.set(nome, valores);
  j.perfilVisto = nome;
  await carregar(nome);
  dizer(`perfil ${nome} gravado em ${r.arquivo} (${Object.keys(valores).length} chaves) e em uso`);
}

$<HTMLInputElement>('arquivo-importar').addEventListener('change', (e) => {
  const f = (e.target as HTMLInputElement).files?.[0];
  if (!f) return;
  void f.text().then(async (texto) => {
    const r = importar(texto, j.itens);
    if (!r.ok) return dizer(`não importou: ${r.erro}`);
    const g = await gravarNoServidor({ acao: 'gravar', nome: r.nome, valores: r.valores });
    if (!g.ok) return dizer(`não gravou o importado: ${g.erro}`);
    j.perfis.set(r.nome, r.valores);
    j.perfilVisto = r.nome;
    dizer(
      `importado ${r.nome} (${Object.keys(r.valores).length} chaves${
        r.ignoradas.length ? `; ignoradas: ${r.ignoradas.join(', ')}` : ''
      }): Carregar este põe em uso`
    );
  });
});

ajustes.onmessage = (e: MessageEvent) => {
  const m = P.lerMensagem(e.data);
  if (m?.tipo === 'estado') { j.receber(m); desenhar(); }
  else if (m?.tipo === 'salvou') dizer(m.texto.replace(/\n/g, ' · '));
};
arcade.onmessage = (e: MessageEvent) => {
  const m = PA.lerMensagem(e.data);
  if (m?.tipo !== 'estado') return;
  j.par = [m.vermelho, m.azul]; j.semente = m.semente; j.fisicaPura = m.fisicaPura; j.fisicaPuraNaRodada = m.fisicaPuraNaRodada;
  enviar(P.pedirEstado()); // depois de cada lançamento, o resto do estado pelo canal de ajustes
};

busca.addEventListener('input', () => acoes.buscar(busca.value));
window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); busca.focus(); busca.select(); }
  else if (e.key === 'Escape') { busca.value = ''; acoes.buscar(''); }
  else if (e.key === 'Enter' && document.activeElement === busca) {
    const primeiro = buscar(j.itens, j.consulta, j.filtros, (k) => j.alterado(k))[0]?.itens[0];
    if (primeiro) { acoes.irAba(primeiro.aba); acoes.selecionar(primeiro.chave); }
  }
});

desenhar();
enviar(P.pedirEstado());
arcade.postMessage(PA.pedirEstado());
setTimeout(() => { if (!j.conectada) dizer('batalha não está aberta: abra /src/tools/visao/ no mesmo endereço (npm run dev) e aperte F2'); }, 1200);
