// claude---(integra-assets)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// BeybladeStadium do Cardavid3234 (3MF de impressão 3D, girado 22,5° na cena), do acervo do dono (acervo/modelagem/estadio-cardavid3234:
// ficha.json, relatório). Parede interna r 162,5 mm, degrau do piso em r 114,25 mm (3,11 mm, já no mapa), rampa média de 12,6°, centro a 2,64 mm.
export default estadio({
  id: 'estadio-cardavid3234',
  nome: 'Estádio Cardavid3234',
  alturas: 'estadio-cardavid3234',
  escala: num(1.0, fonte('stl', 'acervo/modelagem/estadio-cardavid3234/ficha.json', 'mapa de altura em mm reais, a grade do STL do dono (1 mm)')),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // o piso é de plástico (ABS do brinquedo, impresso em 3D neste modelo): o contato "plástico" do BB-10, sem relevo extra (o degrau já está no mapa)
  contato: CONTATO_BB10,
});
