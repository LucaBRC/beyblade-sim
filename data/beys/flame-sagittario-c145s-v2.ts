// claude---(leva-v2-b) Flame Sagittario C145S v2: o STL do dono (Flame Sagittario.stl) com as 5 peças da v1 (cada corpo é cópia exata do dump 3DS: acervo/modelagem/flame-sagittario-c145s-v2/identificacao.json);
// entra como bey à parte, com o glb pintado pelo brinquedo real e o emblema da face (acervo/modelagem/flame-sagittario-c145s-v2). A v1 (flame-sagittario-c145s) fica.
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'flame-sagittario-c145s-v2',
  nome: 'Flame Sagittario C145S v2',
  sentido: 'direita',
  tipo: 'stamina',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Flame_Sagittario_C145S', 'Type=Stamina (infobox)'),
  pecas: { face: 'sagittario', clearWheel: 'sagittario', metalWheel: 'flame', track: 'c145', tip: 's' },
  alturaDaRoda: faixaMm(16.955, 17.195, fonte('stl', 'montagem do STL do dono (acervo/modelagem/flame-sagittario-c145s-v2/montagem.json)',
    'montagem do STL do dono (acervo/modelagem/flame-sagittario-c145s-v2/montagem.json); a v1 não tem STL montado e estima o hR pelo encaixe ponta × track; fundo da borda (r ≥ 16 mm) da roda a 17.075 mm acima do fundo da ponta (a ponta em 0); a faixa é ±0,12')),
});
