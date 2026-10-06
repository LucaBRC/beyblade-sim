// claude---(pos-rodada)
// O aviso de vitória por cima da cena: quem venceu e por quê, sem pausar (com a pós-rodada o sim segue e o vencedor
// continua girando). Só lê a rodada. A faixa é um <div> próprio, criado na primeira chamada: o main.ts chama
// `mostrarAviso(rodada)` uma vez por quadro e o hud.ts não muda.
import type { Fato } from '../../sim/comandos.ts';
import type { Rodada } from './batalha.ts';
import { acaoDoR, fimDaSerie } from './serie-visao.ts'; // claude---(batalha-serie-relogio)
import type { DaSerie } from './serie-visao.ts'; // claude---(batalha-serie-relogio)

const LADO = ['VERMELHO', 'AZUL'] as const;
const COR = ['#ff6a63', '#7aa6ff'] as const;

function motivo(f: Fato | undefined): string {
  if (f?.tipo === 'saiu') return `${(LADO[f.corpo] ?? '?').toLowerCase()} saiu do estádio`;
  if (f?.tipo === 'parou') return `${(LADO[f.corpo] ?? '?').toLowerCase()} ${f.motivo === 'tombou' ? 'tombou' : 'parou de girar'}`;
  return '';
}

/** Título e linha de baixo do aviso, ou null enquanto a rodada não tem resultado. */
export function textoAviso(r: Rodada, serie: DaSerie | null = null): { titulo: string; detalhe: string; cor: string } | null {
  const res = r.resultado;
  if (!res) return null;
  const fato = r.fatos.find((f) => f.tick === res.tick && (f.tipo === 'saiu' || f.tipo === 'parou'));
  const porque = res.finalizacao === 'empate' ? 'os dois caíram no mesmo tick'
    // claude---(batalha-serie-relogio)
    : res.finalizacao === 'tempo' ? `TEMPO: ${
      res.vencedor === null ? 'giros parecidos, a rodada se repete' : `${LADO[res.vencedor].toLowerCase()} guardou mais giro`
    }` : `${res.finalizacao.toUpperCase()}: ${motivo(fato)}`;
  const segue = res.vencedor !== null && r.mundo.posRodada ? ' · o vencedor segue girando' : '';
  const fim = serie?.fim ? fimDaSerie(serie) : null; // claude---(batalha-serie-relogio)
  const pontos = `+${res.pontos} ponto${res.pontos === 1 ? '' : 's'}`;
  return {
    titulo: fim ? fim.titulo : res.vencedor === null ? 'EMPATE' : `${LADO[res.vencedor]} VENCE`,
    // claude---(batalha-serie-relogio)
    detalhe: serie ? `${porque} · ${pontos} · placar ${
      serie.placar.pontos[0]
    } × ${serie.placar.pontos[1]} (${serie.pontosParaVencer} vencem)${segue} · ${acaoDoR(serie)}`
      : `${porque} · ${pontos}${segue} · R recomeça`,
    cor: res.vencedor === null ? '#e8e8e8' : COR[res.vencedor],
  };
}

let faixa: HTMLDivElement | null = null;

/** Mostra (ou esconde) a faixa do resultado. */
export function mostrarAviso(r: Rodada, liberado = true, serie: DaSerie | null = null): void { // claude---(vfx-astra) claude---(batalha-serie-relogio) a série
  const t = liberado ? textoAviso(r, serie) : null;
  if (!faixa) {
    faixa = document.createElement('div');
    faixa.style.cssText = 'position:fixed;bottom:9%;left:50%;transform:translateX(-50%);z-index:11;pointer-events:none;text-align:center;' +
      'font:600 15px system-ui,sans-serif;color:#ddd;background:rgba(10,12,16,0.55);padding:10px 26px;border-radius:10px;transition:opacity .4s;opacity:0';
    document.body.appendChild(faixa);
  }
  faixa.style.opacity = t ? '1' : '0';
  if (!t || faixa.dataset.titulo === t.titulo + t.detalhe) return;
  faixa.dataset.titulo = t.titulo + t.detalhe;
  faixa.innerHTML = '';
  const h = document.createElement('div');
  h.textContent = t.titulo;
  h.style.cssText = `font-size:40px;font-weight:800;letter-spacing:2px;color:${t.cor};text-shadow:0 0 18px ${t.cor}88`;
  const d = document.createElement('div');
  d.textContent = t.detalhe;
  faixa.append(h, d);
}
