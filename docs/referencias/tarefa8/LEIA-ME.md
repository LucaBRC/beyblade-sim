<!-- claude---(restituicao-rapier) -->
# Referências da tarefa 8 (restituição e solve em bloco)

Scripts de Node puros (`node <arquivo>`, sem dependência). Servem para rastrear os números que os testes usam.

## Teste cruzado com o Rapier (`tests/sim/bloco.test.ts`)

- **Fonte:** dimforge/rapier (Apache-2.0), `src/dynamics/solver/contact_constraint/contact_constraint_element.rs`,
  commit 28d0ba9, `ContactConstraintNormalPart::solve_mlcp_two_constraints`, linhas 302–369, caminho de bloco com cfm = 1.
- `ref.mjs`: porte do algoritmo do Rapier (4 candidatos, nesta ordem: ambos, só 0, só 1, nenhum) e uma força bruta
  independente que enumera os 4 conjuntos ativos e confere a complementaridade.
- `gerar.mjs`: monta a K de cada caso (1 corpo contra o chão, `K_ij = 1/m + x_i·x_j/I1`, m = 0,04 kg, I1 = 6e-6 kg·m²),
  roda o porte e a força bruta (para se divergirem em 1e-15) e imprime os `esperado` colados no teste:
  `node gerar.mjs`. Os 5 casos saem iguais aos do teste. Diferença medida nossa × Rapier: no máximo 3,5e-18.
- A diferença esperada é só com K singular: o Rapier cai para o sequencial com det ≤ 0,01·k11·k22, o nosso resolve exato.

## Teto de 0,9 na restituição (`src/content/esquema-restituicao.ts`)

- **Fonte:** Jolt Physics, `Jolt/Physics/Constraints/ContactConstraintManager.cpp`, commit 9ef6ce6, linhas 94–118: o
  Jolt compensa a gravidade na velocidade-alvo do quique (`force_delta_velocity`). O nosso solver não compensa.
- `quica.mjs`: modelo 1D de uma bola caindo de 0,8 mm sobre o chão, passo de 1/2000 s, com a mesma regra de alvo do
  nosso contato (quique `e·vn` acima de LIM, correção de penetração com β e folga). Imprime a altura máxima na segunda
  metade da simulação e a energia final sobre a inicial, sem e com a compensação:
  `node quica.mjs` (e = 0,6; 0,9; 0,95; 0,99) ou `node quica.mjs 0.905 0.91` (os e que você passar).
- **Limiar, reproduzido por dois revisores:** sem compensação, e = 0,9 e e = 0,905 não sustentam o quique (altura 0);
  e = 0,91 sustenta (0,161 mm, E/E0 = 0,213); e = 0,95 dá 0,498 mm; e = 0,99 ganha energia (E/E0 = 13,8). Com a
  compensação, nenhum se sustenta. Por isso o teto é 0,9.
- **O limiar depende dos parâmetros do modelo**, que estão no começo de `quica.mjs`: β = 0,2 (correção de penetração),
  FOLGA = 2e-5 m (folga antes de corrigir), LIM = 0,05 m/s (velocidade mínima para quicar), MARGEM = 3 mm
  (distância em que o contato especulativo age) e dt = 1/2000 s. Outro conjunto de parâmetros move o 0,91. É um
  modelo simplificado, não o solver inteiro: o 0,9 é um teto conservador, não o limiar exato do simulador.
