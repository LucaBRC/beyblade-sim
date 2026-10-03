<!-- claude---(ajustes) -->
# Janela de ajustes (F2)

Tudo o que o catálogo (`listarParametros`, `docs/parametros.md`) deixa mexer, numa janela própria, em outra aba ou monitor.
Abre com **F2** na batalha (`npm run dev`, `/src/tools/visao/`) ou direto em `/src/tools/ajustes/`. Mockup aprovado: "Ajustes C".
Fala com a batalha pelo BroadcastChannel `beyblade-ajustes` (`protocolo.ts`); a batalha continua a dona do estado (o `Painel` do F1).

## O que tem

- **Abas:** Partida, Sensação arcade, Beys e pontas, Estádios, Física fina e Catálogo cru (todas as chaves, em tabela).
  Efeitos, Som, Câmera e Lançamento estão desabilitadas ("etapa 2": as constantes ainda moram no código, em `src/tools/visao/`);
  mostram só os atalhos de tecla que a batalha já tem (a janela manda a tecla; `TECLAS` lista as permitidas).
- **Cada item:** nome e descrição (`nomes.ts`; o texto da J ganha), valor, unidade e faixa, chave e arquivo copiáveis,
  etiqueta **FÍS** (física e replays) / **ARC** (só a batalha) / **VIS** / **SOM**, selo **salva** / **não salvável hoje**
  (sem arquivo em `data/tuning/`) / **fixo** (medida, número cru) / **sem efeito hoje**, e a marca "alterado" (≠ disco).
- **Busca global** (Ctrl+K), agrupada por aba, com os filtros do topo (etiqueta, só alterados, só salváveis). `?busca=`, `?aba=`, `?item=` na URL.
- **Restaurar** em três sentidos, por item e por aba: voltar ao salvo, física pura (`PURO`, o que `ARCADE_NEUTRO` faz) e meio da faixa.
- **Perfis:** um conjunto nomeado de valores, por cima do tuning de disco (abaixo).
- **Rodapé:** contagem de alterados, Descartar, Relançar, Repetir semente, Salvar no perfil e Salvar no disco. Tudo vale na próxima rodada (**R**).

## Perfis

- Ficam em `data/tuning/perfis/<nome>.ts` (mesmo formato do tuning: chave → valor em SI). O ativo fica em `data/tuning/perfis/_ativo.ts`
  (`{ nome: 'x' | null }`), nunca no localStorage. Grava a rota `POST /__painel/perfil` (`src/tools/painel/rota-perfil.ts`).
- **Só a batalha os lê:** o `canal-ajustes.ts` pega o perfil ativo (`perfilAtivoDe`, `src/content/perfis.ts`) e o põe como camada no `Painel`. `Dados.tuning` continua só o de disco:
  testes, replays e `npm run calibrar` não veem perfil (teste em `tests/content/perfis.test.ts`; a calibração escreve só `calibracao.ts`).
- Salvar no disco grava só as chaves que já têm arquivo em `data/tuning/` (as de selo "salva"); o resto fica no perfil.
- Exportar e importar em JSON (`formato: 'beyblade-perfil'`); comparar perfil × salvo.

## Arquivos

| Arquivo | O quê |
|---|---|
| `protocolo.ts` | o canal e as mensagens (puro) |
| `abas.ts`, `nomes.ts`, `itens.ts` | aba, nome, descrição, etiqueta, selo e formato de cada chave (puro) |
| `busca.ts`, `restaurar.ts`, `perfis.ts` | busca e filtros, os três restaurar, comparar e exportar perfis (puro) |
| `estado-janela.ts` | o estado da janela e a interface `Acoes` |
| `dom.ts`, `cartao.ts`, `conteudo.ts`, `inspetor.ts`, `topo.ts`, `rodape.ts`, `perfis-vista.ts` | o desenho |
| `servidor.ts` | `fetch` da rota de perfis |
| `main.ts`, `index.html`, `estilo.css` | a página; usa também o canal da J (`beyblade-arcade`) para relançar, o par e a física pura |
| `../visao/canal-ajustes.ts` | o lado da batalha: tecla F2, aplica as mudanças no `Painel`, a camada do perfil ativo |

## Etapa 2 (fora daqui por enquanto)

- As constantes de VFX, som, câmera e lançamento vão para `data/` com faixa e fonte; aí entram no catálogo e aparecem sozinhas nas abas.
- O estado das teclas (look do VFX, volume, mudo) não entra no perfil: pediria um leitor na batalha e mexer em `visao/main.ts`.
