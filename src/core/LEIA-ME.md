# core
Matemática pura e determinística: vetor, quatérnio, PRNG com semente, hash de estado.
<!-- claude---(pilha-assento) -->
Também o assento das peças por célula (`assento.ts`: perfil, erosão, folga mínima) e a pilha do bey (`pilha-do-bey.ts`),
porque o content e o pipeline precisam da mesma conta e o core é o único bloco que os dois podem importar.
Depende de: nada.
Estender: função nova num arquivo pequeno, com teste em `tests/core/`.
Regra: só funções puras; nada de estado global, de `Math.random` ou de relógio.
