<!-- claude---(quina-pontas) -->
# pipeline/quina
Medida (só leitura) da quina das pontas planas do acervo: onde a face plana termina (`a_face`), o raio da quina (`r_q`), o raio externo e o θ* do cone de
equilíbrio. Não toca em `data/` nem no sim. `node pipeline/quina/quina.ts [--so <id>] [--saida <pasta>] [--spec <json>]` imprime as tabelas e grava um
SVG por ponta (+ `resultados.json`) em `D:\beyblade\acervo\mockups-arte\quina\`. PNG: Chrome `--headless=new --use-angle=d3d11` com perfil isolado, `--screenshot`.
`specs.json` (I1, I3, l, `ponta.raio` em SI) vem de `node src/tools/diag/quina/specs.ts` (o pipeline não pode importar o sim, por isso o arquivo no meio).
- `vertices.ts` vértices únicos no referencial do eixo (`origem` para o dump, `caixa` para STL) · `face.ts` raio de suporte por azimute e cobertura do círculo por
  triângulos planos, para cada tolerância de planicidade · `ajuste.ts` perfil inferior, círculo de Kåsa nas janelas de 0,35 e 0,8 mm, "quina resolvida" (≥ 5 pontos e
  R > 2× a maior aresta; senão a maior aresta é o limite superior de r_q) · `contato.ts` ρ(θ) pelo vértice mais baixo da malha inclinada, θ* autoconsistente e fechado
  (sen θ* = (I1/I3)·a / (l − (I1/I3)·r_q)) · `fontes.ts` as malhas (`girar` põe o eixo de giro em Y) · `medir.ts` junta tudo · `svg.ts` a imagem.
- Teste: `tests/pipeline/quina.test.ts` com malha de revolução sintética (a = 2, r_q = 0,5; versão grossa tem de responder "não resolvida").
- Armadilhas: o fundo do `BO_LF` (dump) não é de revolução (6 pontas de estrela em y = 0,012; anel de 6 vértices em r = 3,01, y = 0,212): a_face é o suporte por azimute, não o
  mínimo por raio. O `A-Rubber_Flat` do Hjekydell tem a face em anel (r 1,3 a 1,7) com bossa central; o inserto `BO_RF_rubber_v22` (WeldedMetal, eixo em z) tem face plana, quina de
  r_q = 0,600 exato e parede em r = 2,65. `BO_R2F` e `BO_LF` têm o mesmo fundo (espelhado): não contam como duas fontes.

## Modelos de fã (`assets-medida`)
Os STL/3MF de fã estão em `acervo/assets-usuario` (inventário em `INVENTARIO.md` lá). Só medida, nada em `data/`.
- `componentes.ts` corpos desconexos (soldagem a 1 µm), caixa e volume · `lerarq.ts` STL e 3MF (zip64) · `inventario.ts` tabela de arquivos e corpos repetidos · `identidade.ts` dois corpos são a mesma
  malha? (vértices em (y, r): vale com rotação e espelho) · `confiavel.ts` cada corpo contra os componentes do dump (`--combos`: peça do dump de cada bey) · `fontes-assets.ts` + `assets.ts` pontas dos
  modelos (corpo mais baixo, z → y) pela mesma medida da quina; SVG em `mockups-arte/quina/assets` · `plano.ts` planaridade da face · `rf-comparar.ts` as três malhas de RF lado a lado ·
  `estadio-assets.ts` perfil radial dos estádios na grade do `bb10` (+ `png.ts`, PNG sem dependência).
- Achado: os modelos copiam as peças do dump 3DS (vértices iguais a < 0,001 mm; o `inserto` LF é o `BO_LF`/`BO_R2F`). O que o dump não tem (RF, parte da roda clara do Storm Pegasus) é do autor.
  O RF do asset cai sobre a superfície do A-Rubber_Flat do Hjekydell (`rf-comparar.ts`, controle com deslocamento de 0,1 mm): também não é fonte nova. Cópia não é fonte independente. Teste: `tests/pipeline/assets-medida.test.ts`.
