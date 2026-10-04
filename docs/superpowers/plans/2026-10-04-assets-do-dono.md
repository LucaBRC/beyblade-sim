# Assets do dono no jogo: plano em levas

> claude---(assets-do-dono) Pedido dele (04-10-2026): "faz um plano pra colocar todos esses. quero que coloque todos mesmo,
> se for repetido, faz uma versão v2. esses assets são extremamente bons. divide em levas, e quando acabar o modelo, já pinta
> ele e adiciona ao game junto com os dados pra simulação e os atributos pro arcade."

**Objetivo:** os 30 beys e os 2 estádios de `D:\beyblade\acervo\assets-usuario\` no jogo, cada um modelado, pintado e com
dados de simulação. Os atributos do arcade saem sozinhos das peças (`atributos-arcade.ts`). Bey que já existe ganha uma
versão `-v2` feita do asset; a v1 continua.

**Base:** o caminho do `integra-stl` (L-Drago Destroy e Diablo, `df08fe0`). Malha de física por peça em
`acervo/modelagem/fisica/<bey>/` (`pipeline/fontes-modelagem.ts`), glb pronto em `modelos-prontos.ts` e massas da Fandom.
O inventário da trilha `assets-medida` (`assets-usuario/INVENTARIO.md`) já diz o combo de cada arquivo e o que bate com o dump.

## Ciclo de cada bey (um agente por bey ou por par, worktree própria)

1. **Peças:** separar o `* parts.stl` (ou o montado) em peças: face, clear wheel, roda de metal, track, ponta e, no 4D,
   frame e core. Orientar (mm, Y para cima, eixo em x = z = 0, fundo em 0), fechar a malha (manifold) e exportar um STL
   por peça. `pipeline/quina/componentes.ts` e `identidade.ts` separam e reconhecem as peças que o dump também tem.
2. **Material:** `materiais.json` por peça (metal, PC, ABS/POM, borracha) e as faces de contato (regra dele:
   `preferencias/feedback-mapear-material-ao-modelar`).
3. **Pintura:** paleta do brinquedo real (`pipeline/blender/paleta.py`), com as fotos de `D:\searchbeyblade\lote-*` ou a
   recoloração do dump; glb com um nó por peça; render de produto e de lado em `D:\beyblade\renders\assets-dono\<bey>\`.
4. **Dados:** `data/beys/<id>.ts` e as peças novas em `data/parts/` com:
   - massa da Fandom (Beywiki quando diverge) e face = 1 g;
   - tipo oficial;
   - modelo da ponta (flat, afiada, bola, 4D com modos);
   - hR da montagem;
   - regra 9 (diferença minúscula arredonda).

   Regerar geometria e contornos. Os atributos ATK/DEF/STA saem das peças, e o teste do elenco (`npm run arcade:elenco`) os mostra.
5. **Verificar:** `npm run portao` verde; 10 sementes contra Storm Pegasus e Flame Libra (sanidade, não alvo); o bey aparece
   na seleção com foto e atributos.
6. **Eu:** reviso o diff e as imagens, faço o merge da leva e mostro as imagens a ele.

## Levas (até 3 agentes ao mesmo tempo, por causa da RAM)

| Leva | Beys | Por que juntos |
|---|---|---|
| 1. Simples (tudo do dump) | Fang Leone 130W2D, Evil Befall UW145EWD, Grand Cetus WD145RS, Scythe Kronos T125EDS, Spiral Lyre ED145MF, Flame Byxis 230WD | peças reconhecidas no dump: o ciclo fica testado no caminho fácil |
| 2. Versão v2 | **só Storm Pegasus** (decisão dele, 04-10-2026). Guardados para checar no futuro: Galaxy Pegasus, Meteo L-Drago, Ray Unicorno (Ray Striker), Vulcan Horuseus, Gravity Destroyer, Hades Kerbecs, Storm Aquario, L-Drago Destroy (Destructor) | já tem v1: comparar v1 × v2 na física e no visual |
| 3. Peças fora do dump | Lightning L-Drago 100HF, Kreis Cygnus 145WD, Flash Sagittario 230WD, Beat Lynx, Twisted Tempo 145WD, Blitz Striker 100SF, Proto Nemesis AD145D | a roda (ou outra peça) só existe no asset |
| 4. 4D | Phantom Orion B:D, Variares D:D, Duo Uranus 230WD, Fusion Hades AD145SWD, Death Quetzalcoatl 125RDF, Omega Dragonis, Mercury Anubis, Wing Pegasis 90WF | rodas e pontas 4D com modos; B:D com rolamento |
| 5. Estádios | estádio modular do `ikpoo` (paredes, quartos, clip) e `BeybladeStadium.3mf` do `Cardavid3234` | entram como estádios selecionáveis (tecla E), como o `estadio-arena` |

Ordem: 1 → 2 → 3 → 4, com a 5 em paralelo a qualquer leva.

**Antes da leva 3 (pedido dele):** pesquisar na internet (Beywiki, Fandom) se os beys das levas 3 e 4 têm modos de combate,
porque a maioria tem o sistema 4D (ex.: troca de modo na roda, na track ou na ponta). Cada modo achado vira modo do sistema 4D
(tecla K), como no Diablo Nemesis e no L-Drago Destroy, com a fonte da página. O nome e o combo de cada bey vêm da malha (`INVENTARIO.md`), não
do nome do arquivo (ex.: `Flash Sagitarrio.stl` usa a roda Flash, não a Dark, que é um rótulo errado da tabela).

## Regras

- Os assets indicados por ele já têm o OK. Não criticar as facetas dos STL (ele julga pela forma e pelas cores).
- Gimmick móvel fica rígido, exceto onde o sistema 4D já tem modos (troca de ponta, frame girado).
- Ponta sem calibração fica no meio da faixa. A calibração de todas as pontas é uma rodada só, depois da frente 2.
- Arquivos com até 200 linhas, `claude---(assets-<leva>)`, portão antes de cada merge, fail-stop (2 tentativas).
- Agentes não leem nem escrevem no vault. Eu registro cada leva no quadro e no diário.
