// claude---(configs-livres)
// Os dois botões do F1 para o perfil (o preset da tecla B: Arcade, Realista, Realista custom, Física pura) e a linha que os descreve.
// A conta está em perfil-canal.ts (o canal da J é quem sabe o preset); o F1 e a janela J chamam a mesma.
import type { Pasta_ } from './painel-tipos.ts';

export interface AcoesPerfil { salvarPerfil(): string; padraoPerfil(): string; nomePerfil(): string }

export const DESCRICAO_PERFIL =
  'Perfil = o preset da tecla B (Arcade, Realista, Realista custom ou Física pura). "Salvar no perfil" guarda os valores atuais neste perfil: ao voltar a ele, eles voltam. '
  + '"Padrão do perfil" apaga só o que foi salvo nele e volta aos valores de fábrica. Não mexe no "Salvar alterados" (disco/app). Vale na próxima rodada (R).';

/** Põe os botões no `pane` e a descrição logo abaixo do status (`raiz`); cada clique mostra o texto do resultado. */
export function botoesDoPerfil(pane: Pasta_, a: AcoesPerfil, dizer: (texto: string) => void, raiz: HTMLElement | null): void {
  const d = document.createElement('div');
  d.className = 'painel-status painel-ajuda';
  d.textContent = DESCRICAO_PERFIL;
  raiz?.firstElementChild?.after(d);
  pane.addButton({ title: 'Salvar no perfil (o da tecla B)' }).on('click', () => dizer(a.salvarPerfil()));
  pane.addButton({ title: 'Padrão do perfil (apaga o salvo nele)' }).on('click', () => {
    if (confirm(`Apagar o que foi salvo no perfil ${a.nomePerfil()} e voltar aos valores de fábrica dele?`)) dizer(a.padraoPerfil());
  });
}
