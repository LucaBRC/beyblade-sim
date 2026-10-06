// claude---(ajustes)
// A seção de perfis (à direita, embaixo): a lista com o ativo marcado, a comparação perfil × salvo do perfil escolhido,
// carregar, exportar, importar e salvar o que está em uso num perfil com nome.
import { botao, el, etiqueta, filhos } from './dom.ts';
import type { Acoes, EstadoJanela } from './estado-janela.ts';
import { formatar } from './itens.ts';
import { compararComSalvo, diferencasDoSalvo } from './perfis.ts';

export function desenharPerfis(raiz: HTMLElement, j: EstadoJanela, a: Acoes): void {
  const lista = el('div', 'pfs');
  const chip = (nome: string | null, rotulo: string): HTMLButtonElement => {
    const b = botao(rotulo, () => a.verPerfil(nome), `pf${j.perfilVisto === nome ? ' on' : ''}${j.perfilBatalha === nome ? ' ativo' : ''}`,
      nome === j.perfilBatalha ? 'em uso na batalha' : 'clique para comparar; Carregar põe em uso');
    return b;
  };
  lista.append(chip(null, 'Só o salvo'));
  for (const nome of [...j.perfis.keys()].sort()) lista.append(chip(nome, nome));

  const visto = j.perfilVisto ? j.perfis.get(j.perfilVisto) ?? {} : {};
  const difs = compararComSalvo(j.itens, visto);
  const dl = el('div', 'dl');
  for (const d of difs) dl.append(
    filhos(el('span', 'nm', `${d.item.nome} · ${d.item.contexto}`)), el('span', 'a', formatar(d.item, d.salvoSi)),
    el('span', 'n', formatar(d.item, d.perfilSi)), etiqueta(d.item)
  );
  const titulo = j.perfilVisto ? `Perfil ${j.perfilVisto} × salvo: ${difs.length} diferença${
    difs.length === 1 ? '' : 's'
  }` : 'Só o salvo: data/tuning/ sem perfil por cima';

  const emUso = Object.keys(diferencasDoSalvo(j.itens, (k) => j.atual(k))).length;
  const nome = el('input', 'num');
  nome.placeholder = 'nome-do-perfil';
  nome.value = j.perfilBatalha ?? '';
  nome.style.width = '170px';
  nome.title = 'minúsculas, dígitos e hífen';
  const salvar = botao(`Salvar no perfil (${emUso})`, () => a.salvarPerfil(nome.value.trim()), 'btn',
    'grava em data/tuning/perfis/<nome>.ts tudo o que difere do salvo agora, e põe em uso');
  nome.addEventListener('keydown', (e) => { if (e.key === 'Enter') a.salvarPerfil(nome.value.trim()); });

  raiz.replaceChildren(el('div', 'k2', 'PERFIS'), lista, el('div', 'vazio', titulo));
  if (difs.length > 0) raiz.append(dl);
  if (j.perfis.size === 0) raiz.append(el('div', 'vazio', 'Nenhum perfil ainda: mexa nos valores e salve com um nome.'));
  raiz.append(
    filhos(el('div', 'linha'),
      botao(
        j.perfilVisto === j.perfilBatalha ? 'Em uso' : 'Carregar este', () => a.carregarPerfil(j.perfilVisto), 'btn',
        'põe o perfil em uso na batalha (vale na próxima rodada) e o lembra em data/tuning/perfis/_ativo.ts'
      ),
      botao('Exportar JSON', () => a.exportarPerfil(), 'btn', 'baixa o perfil escolhido (ou o que está em uso, se nenhum)'),
      botao('Importar', () => a.importarPerfil(), 'btn', 'lê um JSON exportado e grava como perfil')),
    filhos(el('div', 'linha'), nome, salvar),
    el('div', 'av', 'Perfil = data/tuning/perfis/<nome>.ts, lido por cima de data/tuning/ só pela batalha (testes, replays e calibração não o veem). "Salvar no disco" grava só as chaves que já têm arquivo; o resto fica no perfil.'));
}
