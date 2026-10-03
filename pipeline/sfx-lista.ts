// claude---(sfx-gemini)
export const SONS_JOGO = [
  'sy_count321', 'sy_count0', 'bey_launcher', 'bey_shoot', 'bey_rolling_loop',
  'bey_rolling_high_loop', 'bey_hit_mm_mid', 'bey_hit_mm_soft', 'bey_hit_mm_hard',
  'bey_hit_wall', 'bey_stop', 'bey_out_long', 'ev_cheer', 'mg_action_bey_fall',
  'strm_battle_win'
] as const;

export const SONS_PROCEDURAL = [
  'impacto_leve', 'impacto_medio_1', 'impacto_medio_2', 'impacto_medio_3',
  'impacto_forte', 'impacto_fortissimo', 'faisca', 'giro_2000rpm_loop',
  'giro_5000rpm_loop', 'giro_8000rpm_loop', 'raspao_plastico_loop',
  'borracha_leve', 'borracha_forte', 'lancamento', 'ringout'
] as const;

export interface InfoCsv {
  nome: string;
  arquivo: string;
  duracao_s: number;
  canais: number;
  taxa_hz: number;
  codificacao: string;
  loop: boolean;
  pitch: number;
  origem: string;
  palpite: string;
}

export function lerIndiceCsv(texto: string): Map<string, InfoCsv> {
  const linhas = texto.trim().split(/\r?\n/);
  const mapa = new Map<string, InfoCsv>();
  if (linhas.length === 0) return mapa;

  for (let i = 1; i < linhas.length; i++) {
    const linha = linhas[i];
    if (!linha || !linha.trim()) continue;
    
    const valores: string[] = [];
    let atual = '';
    let entreAspas = false;
    for (let c = 0; c < linha.length; c++) {
      const char = linha[c];
      if (char === '"') {
        entreAspas = !entreAspas;
      } else if (char === ',' && !entreAspas) {
        valores.push(atual);
        atual = '';
      } else {
        atual += char;
      }
    }
    valores.push(atual);
    
    if (valores.length >= 10) {
      const v = (idx: number) => valores[idx] ?? '';
      const info: InfoCsv = {
        nome: v(0),
        arquivo: v(1),
        duracao_s: parseFloat(v(2)),
        canais: parseInt(v(3), 10),
        taxa_hz: parseInt(v(4), 10),
        codificacao: v(5),
        loop: v(6) === 'sim',
        pitch: parseFloat(v(7)),
        origem: v(8),
        palpite: v(9)
      };
      const id = info.arquivo.replace(/\.wav$/, '');
      mapa.set(id, info);
    }
  }
  return mapa;
}

export interface SomManifesto {
  readonly url: string;
  readonly pitch: number;
  readonly loop: boolean;
}

export type ManifestoSfx = Record<string, SomManifesto>;
