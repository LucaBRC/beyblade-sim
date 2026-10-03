// claude---(sfx-gemini)
import { describe, it, expect } from 'vitest';
import { lerIndiceCsv, SONS_JOGO, SONS_PROCEDURAL } from '../../pipeline/sfx-lista.ts';

describe('sfx-lista', () => {
  it('tem exatamente 25 sons (claude---(sfx-corte) 30 menos o zumbido e a vitória) sem repeticoes', () => {
    const todos = [...SONS_JOGO, ...SONS_PROCEDURAL];
    expect(todos).toHaveLength(25);
    const unicos = new Set(todos);
    expect(unicos.size).toBe(25);
  });

  it('le o csv corretamente lidando com aspas', () => {
    const csvTeste = `nome,arquivo,duracao_s,canais,taxa_hz,codificacao,loop,pitch,origem,palpite
WSD_SY_COUNT321,sy_count321.wav,1.271,1,44100,pcm,nao,1.1,x,"contagem 3, 2, 1"
WSD_BEY_ROLLING_LOOP,bey_rolling_loop.wav,0.774,1,44100,pcm,sim,1.0,y,rolamento longo
`;
    const mapa = lerIndiceCsv(csvTeste);
    expect(mapa.size).toBe(2);
    
    const count = mapa.get('sy_count321');
    expect(count).toBeDefined();
    expect(count?.nome).toBe('WSD_SY_COUNT321');
    expect(count?.loop).toBe(false);
    expect(count?.pitch).toBe(1.1);
    expect(count?.palpite).toBe('contagem 3, 2, 1');
    
    const rolling = mapa.get('bey_rolling_loop');
    expect(rolling).toBeDefined();
    expect(rolling?.nome).toBe('WSD_BEY_ROLLING_LOOP');
    expect(rolling?.loop).toBe(true);
    expect(rolling?.pitch).toBe(1.0);
    expect(rolling?.palpite).toBe('rolamento longo');
  });
});
