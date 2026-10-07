// claude---(leva-lancador-cenario)
// Os cenários do 3DS e o lançador: a lista do pipeline (pipeline/modelos-cena.ts) e a da opção da janela J dizem o mesmo, e cada cenário tem o glb no mapa de
// instalação. Não abre glb nenhum: os glb do acervo (cabeçalho, malha, textura, medidas) estão no cena-glb.pesado.test.ts, da camada pesada.
import { describe, it, expect } from 'vitest';
import { CENARIOS, MODELOS_CENA } from '../../pipeline/modelos-cena.ts';
import { CENARIOS_3DS } from '../../src/tools/visao/cenario/lista.ts';

describe('lista dos cenários: pipeline e tela dizem o mesmo', () => {
  it('os 7 ids, na ordem da opção da janela J, e cada um tem o glb no mapa de instalação', () => {
    expect(CENARIOS.map((c) => c.id)).toEqual(CENARIOS_3DS.map((c) => c.id));
    for (const c of CENARIOS) expect(MODELOS_CENA[c.id], c.id).toBe(`modelagem/cenarios/${c.id}.glb`);
    expect(MODELOS_CENA.lancador).toBe('modelagem/lancador/lancador.glb');
  });
});
