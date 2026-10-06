// claude---(uml-drago)
import { clearWheel, fonte, g } from '../../../src/content/autoria.ts';

// aproximação: o I (momento de inércia) sai dos 4,8 g da fonte espalhados com densidade uniforme (ρ 0,95) sobre a malha do designer, que é maciça por baixo
// (volume de 6,1 g; a peça real é oca). A massa fica toda em volume que a peça real não tem, mais perto do eixo, então o raio de giração é subestimado.
// O efeito é pequeno no I3 do bey, porque a Assault pesa 4,8 g de 35,68 g e a massa dominante é a da Meteo (28,3 g), que não muda
export default clearWheel({
  id: 'l-drago-assault',
  nome: 'Energy Ring L-Drago Assault',
  massa: g(
    4.8,
    fonte(
      'fandom', 'Energy Ring - L-Drago Assault: https://beyblade.fandom.com/wiki/Energy_Ring_-_L-Drago_Assault',
      'WBO 4,70 a 4,85 g; 100% policarbonato, sem borracha (acervo/referencias/ultimate-meteo-l-drago-assault-85xf/MEDIDAS.md). A malha do designer é maciça por baixo (volume 6,1 g): a massa é a do dado'
    )
  ),
  geometria: 'cw-l-drago-assault',
});
