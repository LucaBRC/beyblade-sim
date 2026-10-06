// claude---(integra-assets)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// Estádio modular do ikpoo (STL de impressão 3D: o Beystadium Attack Type em hexágono, 3 paredes e 3 saídas), do acervo do dono
// (acervo/modelagem/estadio-ikpoo-modular: ficha.json, relatório). Parede interna r 154,5 mm, saídas de 15 cm, degrau do piso em r 124,75 mm
// (3,31 mm; o análogo da Tornado Ridge, já no mapa), rampa média de 4,4°. A variante com a peça X (alturas-com-x.json) não entrou.
export default estadio({
  id: 'estadio-ikpoo-modular',
  nome: 'Estádio modular (ikpoo)',
  alturas: 'estadio-ikpoo-modular',
  // claude---(estadios-ajuste) pedido do dono de 04-10-2026: "os estádios novos são muito pequenos" e "têm que ser mais inclinados"
  escala: num(1.85, fonte('stl', 'acervo/modelagem/estadio-ikpoo-modular/ficha.json; fator de design pedido pelo dono, 04-10-2026: "são muito pequenos"', 'o schema só aceita Medida com fonte medida (design exige faixa): a fonte é a grade do STL; Ø interno de ~57–58 cm, a ordem do lab-padrao (Ø ~60 cm); a grade do STL (1 mm) cresce igual em x, z e altura')),
  escalaAltura: num(
    1.8,
    fonte(
      'stl', 'acervo/modelagem/estadio-ikpoo-modular/ficha.json; fator de design pedido pelo dono, 04-10-2026: "mais inclinados"',
      'mesmo motivo da escala; só as alturas: rampa média do piso (centro até o degrau) 6,2° → 11,1°, a ordem da rampa do BB-10 (10,6°)'
    )
  ),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // o piso é de plástico (ABS do brinquedo, impresso em 3D neste modelo): o contato "plástico" do BB-10, sem relevo extra (o degrau já está no mapa)
  contato: CONTATO_BB10,
});
