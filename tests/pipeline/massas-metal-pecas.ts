// claude---(metal-pecas) Massas (as de data/parts) das 6 peças de revolução da saga Metal feitas por medidas (pipeline/revolucao/). Peça solta: nenhum bey
// de fábrica a usa ainda (a trilha que cria os beys as consome); vão para a Oficina. Nenhuma exceção de densidade: a mais alta é a MB, 1,58 g/cm³.
export const MASSA_METAL_PECAS: Record<string, number> = {
  'bo-bs': 0.6, 'bo-mb': 1.5, 'bo-rb': 0.8, 'tr-df105': 1.3, 'tr-ch120': 2.7, 'tr-gb145': 4.5,
};

/** Contornos gerados (rodas, clear wheels e tracks): só os 3 tracks; ponta não tem contorno. */
export const CONTORNOS_METAL_PECAS: readonly string[] = Object.keys(MASSA_METAL_PECAS).filter((id) => /^(mw|cw|tr)-/.test(id));

/** Chaves do catálogo (faixas calibráveis) das pontas soltas: sem bey, nenhuma faixa é usada. */
export const CHAVES_SEM_BEY_METAL_PECAS: readonly string[] = ['bs', 'mb', 'rb'].map((id) => `tips.${id}.`);
