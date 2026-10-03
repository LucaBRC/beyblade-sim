// claude---(arenas-codex)
// Inspiração: Super Control Beyblade Stadium (Metal Fusion), sua Tornado Ridge.
// https://beyblade.fandom.com/wiki/Super_Control_Beyblade_Stadium
// O segundo anel e seu entalhe são variações de design; não existem como medida da referência.
import { estadioLab, faixaGraus, faixaMm, fonte } from '../../src/content/autoria.ts';
import { plastico } from './lab-padrao.ts';

const design = (nota: string) => fonte('design', 'laboratório de crista dupla inspirado no Super Control', nota);

export default estadioLab({
  id: 'lab-crista-dupla', nome: 'Crista dupla',
  raioPiso: faixaMm(180, 200, design('espaço para dois anéis separados')),
  perfil: {
    tipo: 'disco', raioDisco: faixaMm(30, 40, design('disco central para defesa')),
    inclinacao: faixaGraus(5, 7, design('rampa moderada entre os anéis')),
    concordancia: faixaMm(6, 10, design('junção suave')),
  },
  cristas: [{
    raio: faixaMm(135, 145, design('anel externo tipo Tornado Ridge')),
    altura: faixaMm(1.5, 2.5, design('anel externo mais alto')),
    largura: faixaMm(18, 22, design('flanco externo suave')), perfil: { tipo: 'cosseno' },
  }, {
    raio: faixaMm(70, 80, design('segundo anel interno, separado do externo')),
    altura: faixaMm(0.5, 1.5, design('obstáculo interno baixo')),
    largura: faixaMm(14, 18, design('base suave do anel interno')), perfil: { tipo: 'cosseno' },
    entalhes: [{ angulo: faixaGraus(0, 0, design('passagem em +x')), largura: faixaGraus(18, 22, design('interrupção do anel')), borda: faixaGraus(3, 5, design('retorno suave da crista')) }],
  }],
  parede: {
    altura: faixaMm(28, 32, design('parede intermediária')),
    inclinacao: faixaGraus(75, 85, design('rampa de parede moderada')),
    espessura: faixaMm(10, 14, design('topo para conter o ataque')),
    // Três setores regulares de design para alternar órbita e risco de saída.
    aberturas: { numero: 3, largura: faixaGraus(20, 24, design('saídas médias')), fase: faixaGraus(60, 60, design('saídas fora do eixo do entalhe')) },
    contato: plastico,
  },
  contato: plastico,
});
