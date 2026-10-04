// claude---(vfx-astra)
// Coordenador puro do look: um nível alimenta desenho e chamada, com promoção da rajada existente.
import type { Nivel } from '../niveis.ts';
import type { Lance } from './direcao.ts';
import type { Pincel } from './pincel.ts';
import { contatoMetal, rupturaMetal, METAL } from './metal.ts';

export class MetalEstado {
  sequencia: { l: Lance; nivel: Nivel; inicio: number; idade: number; rompeu: boolean; chamou: boolean; contexto: boolean } | null = null;
  acento: { l: Lance; nivel: Nivel; serial: number } | null = null;
  chamada = { texto: '', grande: false, serial: 0 };
  fim: { tipo: 'saiu' | 'parou'; inicio: number; idade: number; chamou: boolean } | null = null;
  rastroAte = -1;
  private ultimaCamera = -Infinity;
  private ultimaChamada = -Infinity;
  private ultimoTexto = '';
  private serial = 0;

  limpar(): void {
    this.sequencia = null; this.acento = null; this.fim = null; this.rastroAte = -1;
    this.ultimaCamera = this.ultimaChamada = -Infinity; this.ultimoTexto = '';
    this.chamada = { texto: '', grande: false, serial: ++this.serial };
  }

  choque(p: Pincel, l: Lance, nivel: Nivel, t: number, investida = false): void {
    if (this.fim || nivel < 2) return;
    const s = this.sequencia, promove = s !== null && t - s.inicio < 0.03;
    if (promove && nivel <= s.nivel) return;
    // Promove o efeito já em curso: elimina a cunha anterior e cancela sua fase ainda não emitida.
    if (promove) { p.luz.limpar(); p.materia.limpar(); }
    contatoMetal(p, l, nivel === 4);
    this.sequencia = { l, nivel, inicio: promove ? s.inicio : t, idade: promove ? s.idade : 0,
      rompeu: false, chamou: promove ? s.chamou : false, contexto: investida || (promove && s.contexto) };
    if (nivel >= 3 && t - this.ultimaCamera >= 0.25) {
      this.ultimaCamera = t; this.acento = { l, nivel, serial: ++this.serial };
    } else if (promove && this.acento) this.acento.nivel = nivel;
  }

  terminar(p: Pincel, l: Lance, tipo: 'saiu' | 'parou', t: number): void {
    if (this.fim) return;
    this.sequencia = null; this.acento = null; this.rastroAte = -1;
    this.fim = { tipo, inicio: t, idade: 0, chamou: false };
    p.luz.limpar(); p.materia.limpar();
    this.chamada = { texto: '', grande: false, serial: ++this.serial };
    if (tipo === 'saiu') METAL.ringOut(p, l); else METAL.parou(p, l);
  }

  quadro(p: Pincel, dt: number, t: number): void {
    const f = this.fim;
    if (f) {
      f.idade += dt;
      if (!f.chamou && f.idade >= (f.tipo === 'saiu' ? 0.12 : 0.18)) {
        f.chamou = true; this.chamada = { texto: f.tipo === 'saiu' ? 'FORA!' : 'SEM GIRO', grande: true, serial: ++this.serial };
      }
      return;
    }
    const s = this.sequencia;
    if (!s) return;
    s.idade += dt;
    if (s.nivel >= 3 && !s.rompeu && s.idade >= (s.nivel === 4 ? 0.045 : 0.08)) {
      s.rompeu = true; rupturaMetal(p, s.l, s.nivel === 4);
      if (s.nivel === 4) this.rastroAte = t + 0.12;
    }
    if (!s.chamou && s.idade >= 0.06 && s.nivel >= 3) {
      s.chamou = true;
      const texto = s.contexto ? 'INVESTIDA!' : s.nivel === 4 ? 'PANCADA!' : 'IMPACTO!';
      // Repetição é suprimida, nunca troca a palavra por um nível que não ocorreu.
      if (s.inicio - this.ultimaChamada >= 6 && texto !== this.ultimoTexto) {
        this.ultimaChamada = s.inicio; this.ultimoTexto = texto;
        this.chamada = { texto, grande: s.nivel === 4, serial: ++this.serial };
      }
    }
    if (s.idade > 0.45) this.sequencia = null;
  }
}
