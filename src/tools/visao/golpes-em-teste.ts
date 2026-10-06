// claude---(golpes-no-jogo)
// O painel "Golpes · em teste" da batalha (tecla F): um interruptor para cada golpe manual (Investida, Bloqueio, Desvio) e para a CPU usar
// golpes. Regra do dono (04-10-2026): função nova entra desligada e ele liga para testar. Os interruptores valem por cima do `ligado` de
// data/tuning/controles.ts; mexer em um relança a rodada com a mesma semente (Shift+R), para comparar com e sem. Ficam guardados neste
// navegador (localStorage); sem storage, tudo começa desligado. Os golpes só existem no modo Arcade (B); o replay não tem.
import type { GolpesLigados } from '../controles/controlador.ts';
import { el } from './selecao/dom.ts';

type Chave = 'investida' | 'teleguiada' | 'bloqueio' | 'desvio' | 'cpu'; // claude---(investida-guiada) teleguiada

const ITENS: readonly { readonly chave: Chave; readonly nome: string; readonly frase: string }[] = [
  {
    chave: 'investida', nome: 'Investida · 1P Z · 2P Num 1 ou vírgula',
    frase: 'prepara 0,25 s com a mira travada e avança pelo impulso; errar deixa 1,1 s exposto'
  },
  // claude---(investida-guiada)
  {
    chave: 'teleguiada', nome: 'Investida teleguiada',
    frase: 'na estocada o bey segue o rival até a 1ª batida (vira a velocidade aos poucos: um Desvio rápido ainda escapa)'
  },
  {
    chave: 'bloqueio', nome: 'Bloqueio · 1P X · 2P Num 2 ou ponto',
    frase: 'planta o bey por 2 s: defesa ×2,4, coice menor, devolve parte do dano (perfeito nos primeiros 0,3 s)'
  },
  { chave: 'desvio', nome: 'Desvio · 1P D · 2P Num 3 ou barra', frase: 'impulso para longe do rival (para o centro perto da borda), solto por 1,6 s' },
  { chave: 'cpu', nome: 'CPU do 2P usa golpes (Y)', frase: 'desligado: o 2P é humano (as teclas acima). Ligado: a CPU joga e cede quando o 2P aperta' },
];

const GUARDA = 'beyblade.golpes-em-teste';

const CSS = `
#golpes-teste { position:fixed; right:18px; top:150px; z-index:40; width:330px; padding:12px 14px; font:13px/1.35 system-ui,sans-serif;
  color:#e8eef6; background:rgba(12,16,24,.92); border:1px solid rgba(143,208,255,.35); border-radius:8px; box-shadow:0 6px 24px rgba(0,0,0,.5); }
#golpes-teste h3 { margin:0 0 2px; font-size:14px; letter-spacing:.06em; color:#8fd0ff; }
#golpes-teste .sub { margin:0 0 10px; font-size:11px; opacity:.7; }
#golpes-teste label { display:flex; gap:10px; align-items:flex-start; padding:7px 0; border-top:1px solid rgba(255,255,255,.08); cursor:pointer; }
#golpes-teste input { margin-top:3px; accent-color:#8fd0ff; }
#golpes-teste b { display:block; font-weight:600; }
#golpes-teste small { display:block; opacity:.7; }
#golpes-teste .aviso { margin-top:8px; font-size:11px; color:#ffcf6e; }
`;

function ler(): GolpesLigados {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(GUARDA) ?? '{}');
    if (!v || typeof v !== 'object') return {};
    const o = v as Record<string, unknown>;
    return Object.fromEntries(ITENS.filter((i) => typeof o[i.chave] === 'boolean').map((i) => [i.chave, o[i.chave] as boolean]));
  } catch { return {}; }
}

export class PainelGolpes {
  readonly raiz: HTMLDivElement;
  private estado: Record<Chave, boolean>;
  private readonly aviso: HTMLElement;
  private readonly mudou: () => void;

  /** `mudou`: chamado a cada interruptor (a batalha relança com a mesma semente). */
  constructor(mudou: () => void) {
    this.mudou = mudou;
    const guardado = ler();
    // claude---(investida-guiada) teleguiada
    this.estado = {
      investida: guardado.investida ?? false, teleguiada: guardado.teleguiada ?? false, bloqueio: guardado.bloqueio ?? false, desvio: guardado.desvio ?? false,
      cpu: guardado.cpu ?? false
    };
    const estilo = el('style');
    estilo.textContent = CSS;
    document.head.append(estilo);
    this.raiz = el('div');
    this.raiz.id = 'golpes-teste';
    this.raiz.append(el('h3', '', 'GOLPES · EM TESTE'), el('p', 'sub', 'desligado = como era antes · F fecha · mexer relança a mesma partida'));
    for (const item of ITENS) {
      const caixa = el('input');
      caixa.type = 'checkbox';
      caixa.checked = this.estado[item.chave];
      caixa.addEventListener('change', () => { this.estado[item.chave] = caixa.checked; this.guardar(); this.mudou(); });
      const texto = el('span');
      texto.append(el('b', '', item.nome), el('small', '', item.frase));
      const linha = el('label');
      linha.append(caixa, texto);
      this.raiz.append(linha);
    }
    this.aviso = el('div', 'aviso');
    this.raiz.append(this.aviso);
    this.raiz.style.display = 'none';
  }

  /** Os interruptores para a próxima rodada: só os que diferem do tuning precisariam ir, mas mandar todos deixa o painel como única fonte. */
  ligados(): GolpesLigados { return { ...this.estado }; }

  get aberto(): boolean { return this.raiz.style.display !== 'none'; }
  alternar(): void { this.raiz.style.display = this.aberto ? 'none' : ''; }

  /** O aviso de baixo: algum golpe ligado mas a rodada sem golpes (fora do modo Arcade ou no replay). */
  avisar(rodadaTemGolpes: boolean, replay: boolean): void {
    const algum = this.estado.investida || this.estado.bloqueio || this.estado.desvio;
    const t = !algum ? '' : replay ? 'o replay não tem golpes' : rodadaTemGolpes ? '' : 'os golpes só existem no modo Arcade (B troca o preset)';
    if (this.aviso.textContent !== t) this.aviso.textContent = t;
  }

  private guardar(): void {
    try { localStorage.setItem(GUARDA, JSON.stringify(this.estado)); } catch { /* sem storage: vale só nesta sessão */ }
  }
}
