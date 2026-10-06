// claude---(ajustes)
// O rodapé fixo: quantos itens estão alterados, quando valem, a conexão com a batalha, a última mensagem e as ações.
import { botao, el, filhos } from './dom.ts';
import type { Acoes, EstadoJanela } from './estado-janela.ts';

export function desenharRodape(raiz: HTMLElement, j: EstadoJanela, a: Acoes, nomeDe: (id: string) => string): void {
  const n = j.alterados().length;
  const salvaveis = j.salvaveisPendentes().length;
  const conn = el('span', `conn${j.conectada ? ' ok' : ''}`);
  conn.textContent = !j.conectada ? '● batalha não conectada (F2 na batalha, mesmo endereço)'
    : j.replay ? '● batalha em replay: nada aqui vale'
    : `● batalha conectada · ${nomeDe(j.par[0])} × ${nomeDe(j.par[1])} · semente ${j.semente ?? '—'}`;
  const msg = el('span', 'msg', j.mensagem);
  msg.title = j.mensagem;
  raiz.replaceChildren(
    el('span', `pend${n > 0 ? ' on' : ''}`),
    el('b', '', `${n} alterado${n === 1 ? '' : 's'}`),
    filhos(el('span', 'quando'), ' · vale na próxima rodada (', el('kbd', '', 'R'), ')'),
    conn, msg, el('span', 'sp'),
    botao('Descartar', () => a.descartar(), 'btn', 'volta o que foi mexido e não salvo ao perfil em uso (ou ao salvo)'),
    botao('Relançar', () => a.relancar(false), 'btn', 'mesmos beys, semente nova'),
    botao('Repetir semente', () => a.relancar(true), 'btn', 'a mesma partida de novo'),
    botao(
      'Salvar no perfil', () => a.salvarPerfil(j.perfilBatalha ?? ''), 'btn',
      'grava no perfil em uso tudo o que difere do salvo (sem perfil: dê um nome na seção Perfis)'
    ),
    botao(`Salvar no disco (${salvaveis} de ${n})`, () => a.salvarDisco(), 'btn pri',
      'grava em data/tuning/ as alteradas que têm linha lá (o Salvar do F1); as outras só num perfil'));
}
