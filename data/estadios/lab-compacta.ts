// claude---(arenas-codex)
// Inspiração: Beystadium Super Attack Type (Metal Fusion), BB-41.
// https://beyblade.fandom.com/wiki/Beystadium_Super_Attack_Type
// Redução circular de design para batalhas rápidas; não reproduz a geometria especial do original.
import { estadioLab, faixaGraus, faixaMm, fonte } from '../../src/content/autoria.ts';
import { plastico } from './lab-padrao.ts';

const design = (nota: string) => fonte('design', 'laboratório compacto inspirado no Super Attack Type', nota);

export default estadioLab({
  id: 'lab-compacta', nome: 'Combate compacto',
  raioPiso: faixaMm(105, 125, design('menos espaço para fugir do adversário')),
  perfil: {
    tipo: 'tigela', inclinacao: faixaGraus(7, 9, design('traz os beys rapidamente ao centro')),
    concordancia: faixaMm(10, 14, design('centro arredondado compacto')),
  },
  cristas: [],
  parede: {
    altura: faixaMm(24, 28, design('contenção moderada no espaço pequeno')),
    inclinacao: faixaGraus(90, 90, design('choque horizontal')),
    espessura: faixaMm(6, 10, design('topo compacto')),
    // Três saídas regulares são design; não modelam bolsões que devolvem o bey.
    aberturas: { numero: 3, largura: faixaGraus(28, 32, design('passagem para uma roda mesmo com raio pequeno')), fase: faixaGraus(60, 60, design('distribuição regular das saídas')) },
    contato: plastico,
  },
  contato: plastico,
});
