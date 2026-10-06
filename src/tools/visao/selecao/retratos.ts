// claude---(selecao-hud)
// A imagem de cada bey na seleção: a foto do .glb (fotos-beys.ts, a mesma da janela arcade) quando o modelo existe,
// e até ela chegar (ou se não houver .glb) um retrato gerado na hora: disco com as lâminas na cor do tipo e as
// iniciais. O cartão nunca fica vazio.
import type { TipoBey } from '../../../content/tipos.ts';
import { fotografarBeys } from '../fotos-beys.ts';
import type { Ficha } from './ficha.ts';
import { filaDeRetratos } from './fila-retratos.ts'; // claude---(consertos-pequenos)

export const COR_TIPO: Readonly<Record<TipoBey, string>> = { ataque: '#ff7a1a', defesa: '#35d07f', stamina: '#ffd23f', equilibrio: '#b06bff' };

/** Retrato gerado (dataURL PNG, 256 px): disco em perspectiva, 4 lâminas na cor do tipo, iniciais no centro. */
export function retratoGerado(f: Ficha): string {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  if (!g) return '';
  g.translate(128, 132);
  g.scale(1, 0.62);
  g.fillStyle = 'rgba(0,0,0,0.45)';
  g.beginPath(); g.ellipse(0, 26, 104, 104, 0, 0, 2 * Math.PI); g.fill();
  const cor = COR_TIPO[f.tipo];
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 === 0 ? cor : '#3a4160';
    g.beginPath(); g.moveTo(0, 0);
    g.arc(0, 0, 100, (i * Math.PI) / 4 + 0.3, ((i + 1) * Math.PI) / 4 + 0.3);
    g.closePath(); g.fill();
  }
  g.strokeStyle = '#c9cdd9'; g.lineWidth = 4;
  g.beginPath(); g.arc(0, 0, 100, 0, 2 * Math.PI); g.stroke();
  g.fillStyle = '#1b2033';
  g.beginPath(); g.arc(0, 0, 40, 0, 2 * Math.PI); g.fill();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#f3f4f8';
  g.font = '700 30px Bahnschrift, "Segoe UI", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(f.nome.split(' ').map((p) => p[0]).join('').slice(0, 3).toUpperCase(), 128, 133);
  return c.toDataURL('image/png');
}

/** claude---(oficina-tela) as fotos já tiradas valem para a próxima seleção (ela se refaz quando os combos mudam): sem refotografar os 46 */
// claude---(selecao-c) uma por `folga` (o layout C enquadra com mais margem que a seleção de antes)
const CACHES = new Map<number, Map<string, string>>();

export class Retratos {
  private readonly urls = new Map<string, string>();
  private readonly comFoto = new Set<string>();
  private pedido = false;
  /** chamado quando a foto de um bey chega */
  aoMudar: (id: string) => void = () => {};

  private readonly fichas: ReadonlyMap<string, Ficha>;
  private readonly fotos: Map<string, string>; // claude---(selecao-c)
  private readonly folga: number | undefined; // claude---(selecao-c) undefined = o enquadramento de sempre (fotos-beys.ts)
  constructor(fichas: ReadonlyMap<string, Ficha>, folga?: number) {
    this.fichas = fichas;
    this.folga = folga;
    this.fotos = CACHES.get(folga ?? 0) ?? new Map(); CACHES.set(folga ?? 0, this.fotos); // claude---(selecao-c)
    // claude---(oficina-tela) FOTOS
    for (const [id, f] of fichas) { const foto = this.fotos.get(id); this.urls.set(id, foto ?? retratoGerado(f)); if (foto) this.comFoto.add(id); }
  }

  url(id: string): string { return this.urls.get(id) ?? ''; }
  temFoto(id: string): boolean { return this.comFoto.has(id); }

  /** Fotografa os .glb uma vez (na primeira abertura da seleção); bey sem .glb fica com o retrato gerado. */
  fotografar(): void {
    if (this.pedido) return;
    this.pedido = true;
    // claude---(oficina-tela) o combo sai das peças (Modelos.montarCombo); claude---(consertos-pequenos) a ordem vem de filaDeRetratos
    void fotografarBeys(filaDeRetratos(this.fichas.keys(), this.fotos), (id, url) => {
      if (!url) return;
      if (!id.startsWith('combo-')) this.fotos.set(id, url); // combo salvo de novo troca as peças: sem guardar
      this.urls.set(id, url);
      this.comFoto.add(id);
      this.aoMudar(id);
    }, 256, this.folga).catch((e: unknown) => console.warn('fotos da seleção:', e));
  }
}
