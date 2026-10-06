// claude---(configs-livres)
// "Salvar no perfil" e "Padrão" (F1 e janela J): o perfil é o preset da tecla B. O que ele guarda (perfil-guardado.ts) volta ao escolher o preset:
// Arcade e Física pura levam as chaves ao estado do F1 (como um slider), Realista e Realista custom guardam os sliders da J (`sobre`) e as
// chaves que vão ao F1 em qualquer preset. Ao trocar de preset, o que o perfil anterior pôs no F1 sai (sem isso o Arcade vazaria no Realista).
import { ROTULOS_PRESET, ehRealista } from '../painel-arcade/protocolo.ts';
import type { PresetBatalha } from '../painel-arcade/protocolo.ts';
import type { Slider } from '../painel-arcade/modelo.ts';
import { vaiAoF1 } from './canal-arcade-tipos.ts';
import type { PainelDoCanal } from './canal-arcade-tipos.ts';
import { apagarPerfil, gravarPerfil, lerPerfil, textoPadraoPerfil, textoSalvouPerfil } from './perfil-guardado.ts';
import type { Guarda } from './preset-guardado.ts';

/** O que o perfil pede ao canal da J. */
export interface Anfitriao {
  readonly guarda: Guarda | null;
  readonly painel: PainelDoCanal;
  readonly sliders: ReadonlyMap<string, Slider>;
  readonly chaves: readonly string[];
  ativo(): PresetBatalha;
  desligados(): string[];
  /** o slider mexido, roteado pelo preset (Arcade → F1, Realista → `sobre`) */
  mudar(chave: string, valor: number): void;
  /** os golpes mexidos na janela entram no F1 antes de coletar; `limparGolpes` os esquece (Padrão) */
  golpesAoPainel(): void;
  limparGolpes(): void;
}

export class PerfilDoPreset {
  /** os sliders mexidos no Realista (SI), por cima do preset; só vivem até trocar de preset */
  sobre: Record<string, number> = {};
  private noPainel = new Set<string>();
  private readonly h: Anfitriao;
  constructor(h: Anfitriao) { this.h = h; }

  /** A chave tem valor no F1 neste preset? Arcade: todas as que ele lê; os outros: as de qualquer preset (rpm, Oficina, física...). */
  private doF1(k: string): boolean {
    if (this.h.ativo() === 'arcade') return !this.h.desligados().includes(k);
    return vaiAoF1(k) || !(k.startsWith('arcade.') || k.startsWith('controles.'));
  }

  /** Os valores de agora do preset ativo (SI): o que foi mexido no F1 e vale aqui, mais os sliders do Realista. */
  coletar(): Record<string, number> {
    this.h.golpesAoPainel();
    const m: Record<string, number> = {};
    for (const k of this.h.painel.pendentes?.() ?? []) {
      const v = this.h.painel.valorDe(k);
      if (v !== undefined && this.doF1(k)) m[k] = v;
    }
    return ehRealista(this.h.ativo()) ? { ...m, ...this.sobre } : m;
  }

  private aplicar(mapa: Readonly<Record<string, number>>): void {
    const h = this.h;
    for (const [k, v] of Object.entries(mapa)) {
      const s = h.sliders.has(k);
      if (s) h.mudar(k, v); else if (this.doF1(k)) h.painel.mudar(k, v); else continue;
      if (!s || vaiAoF1(k) || h.ativo() === 'arcade') this.noPainel.add(k);
    }
  }

  /** Tira o que o perfil anterior pôs e põe o do preset ativo (ao abrir e ao escolher o preset, de novo também). */
  carregar(): void {
    this.h.painel.voltarChaves?.([...this.noPainel]);
    this.noPainel.clear();
    this.sobre = {};
    this.aplicar(lerPerfil(this.h.guarda, this.h.ativo()));
  }

  /** O botão "Salvar no perfil": guarda os valores atuais no perfil ativo e devolve o texto. */
  salvar(): string {
    const m = this.coletar();
    const ok = gravarPerfil(this.h.guarda, this.h.ativo(), m);
    for (const k of this.h.painel.pendentes?.() ?? []) if (k in m) this.noPainel.add(k); // o que veio do F1 sai dele ao trocar de preset
    return textoSalvouPerfil(ROTULOS_PRESET[this.h.ativo()], Object.keys(m).length, ok);
  }

  /** O botão "Padrão": apaga o salvo do perfil ativo e volta os valores aos de fábrica dele (o tuning de disco/app). */
  padrao(): string {
    const ok = apagarPerfil(this.h.guarda, this.h.ativo());
    this.h.painel.voltarChaves?.([...new Set([...this.noPainel, ...this.h.chaves])]);
    this.noPainel.clear();
    this.sobre = {};
    this.h.limparGolpes();
    return textoPadraoPerfil(ROTULOS_PRESET[this.h.ativo()], ok);
  }
}
