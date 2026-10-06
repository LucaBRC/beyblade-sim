// claude---(controles-manuais)
// Os golpes manuais do modo Arcade (data/controles.ts): barra de energia, Investida, Bloqueio, Desvio e a CPU. Só tipo e esquema
// aqui (o carregar.ts importa sem ciclo); a compilação para SI e para o formato do `game` fica em compilar-controles.ts.
import { z } from 'zod';
import type { Faixa } from './autoria.ts';
import { esquemaFaixa } from './esquemas.ts';

/** Os campos de cada grupo (a chave do tuning é `controles.<grupo>.<campo>`). */
export const CAMPOS_CONTROLES = {
  barra: ['inicial', 'enchePorSegundo', 'porBatida', 'vazia'], // claude---(batalha-ativa) vazia: toggle
  // claude---(golpes-patch) tetoChoque claude---(investida-guiada) a guia claude---(batalha-ativa) duas fases e status por golpe
  investida: [
    'custo', 'duracao', 'impulso', 'custoGiro', 'ataque', 'defesa', 'previsao', 'puxada', 'ligado', 'preparacaoS', 'recuperacaoS', 'recuperacaoErroS',
    'recuperacaoAtrito', 'recuperacaoDefesa', 'recuperacaoErroDefesa', 'tetoChoque', 'teleguiada', 'guiaCadaS', 'guiaAceleracao', 'duasFases', 'travaS',
    'coneCos', 'toqueCusto', 'toqueSen', 'statusGolpe', 'statusK', 'statusPrepS'
  ],
  // claude---(gameplay-v2) ligado
  bloqueio: ['custo', 'duracao', 'custoGiro', 'ataque', 'defesa', 'coice', 'atrito', 'devolve', 'perfeitoS', 'perfeitoMult', 'ligado'],
  desvio: [
    'custo', 'duracao', 'impulso', 'velocidadeMax', 'afastar', 'bordaFracao', 'puxadaCentro', 'ataque', 'defesa', 'coice', 'atrito', 'giroPonta', 'ligado'
  ],
  orbita: ['ligado', 'aceleracao', 'cadaS'], // claude---(batalha-ativa) Inclinar
  especial: ['ligado', 'giroMin', 'custoGiro', 'preparacaoS', 'tetoChoque', 'ataque'], // claude---(batalha-ativa) proposta D
  // claude---(cpu-esperta)
  cpu: [
    'cadencia', 'alcance', 'perdendo', 'pBloqueio', 'erroLeitura', 'cedeS', 'ligado', 'nivel', 'reacaoFacil', 'reacaoMedio', 'reacaoDificil', 'erroFacil',
    'erroMedio', 'erroDificil', 'velRapida', 'velLenta'
  ],
} as const;

export type GrupoControles = keyof typeof CAMPOS_CONTROLES;
export type Controles = { readonly [G in GrupoControles]: { readonly [C in (typeof CAMPOS_CONTROLES)[G][number]]: Faixa } };

const grupo = (campos: readonly string[]) => z.strictObject(Object.fromEntries(campos.map((c) => [c, esquemaFaixa])));
export const esquemaControles = z.strictObject(Object.fromEntries(
  Object.entries(CAMPOS_CONTROLES).map(([g, campos]) => [g, grupo(campos)]),
)) as unknown as z.ZodType<Controles>;
