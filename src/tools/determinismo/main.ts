// claude---(pagina-determinismo)
// Roda os replays de referência (tests/replays/*.json) no navegador e confere os hashes.
// Cede ao navegador a cada replay com setTimeout (requestAnimationFrame não roda com a aba escondida).

import { carregarDadosNavegador } from '../../content/dados-navegador.ts';
import { rodarReplay, primeiraDivergencia } from '../replay.ts';
import type { Replay } from '../replay.ts';

const replays = import.meta.glob('/tests/replays/*.json', { eager: true, import: 'default' }) as Record<string, Replay>;
const linhas = document.getElementById('linhas') as HTMLDivElement;
const veredito = document.getElementById('veredito') as HTMLDivElement;

function escrever(texto: string, falhou: boolean): void {
  const linha = document.createElement('div');
  linha.textContent = texto;
  if (falhou) linha.className = 'falha';
  linhas.appendChild(linha);
}

function rodarUm(nome: string, replay: Replay, dados: ReturnType<typeof carregarDadosNavegador>): boolean {
  try {
    // claude---(electron) publica os hashes reais para comparar Electron × Node, sem mudar a montagem.
    const hashes = rodarReplay(replay, dados);
    const div = primeiraDivergencia(replay.hashes, hashes);
    escrever(div ? `${nome}: DIVERGIU no tick ${div.tick}` : `${nome}: ok`, div !== null);
    const linha = linhas.lastElementChild as HTMLElement;
    linha.dataset.replay = nome;
    linha.dataset.hashes = JSON.stringify(hashes);
    return div === null;
  } catch (e) {
    escrever(`${nome}: ERRO ${e instanceof Error ? e.message : String(e)}`, true);
    return false;
  }
}

async function principal(): Promise<boolean> {
  const dados = carregarDadosNavegador();
  for (const erro of dados.erros) escrever(`dados: ${erro}`, true);
  const nomes = Object.keys(replays).sort();
  if (nomes.length === 0) escrever('nenhum replay encontrado em tests/replays', true);
  let tudoOk = dados.erros.length === 0 && nomes.length > 0;
  for (const caminho of nomes) {
    await new Promise<void>((r) => setTimeout(r, 0));
    const nome = caminho.split('/').pop() ?? caminho;
    if (!rodarUm(nome, replays[caminho]!, dados)) tudoOk = false;
  }
  return tudoOk;
}

principal()
  .catch((e: unknown) => {
    escrever(`ERRO ${e instanceof Error ? e.message : String(e)}`, true);
    return false;
  })
  .then((ok) => {
    veredito.textContent = ok ? 'ok' : 'falhou';
    veredito.dataset.pronto = '1';
  });
