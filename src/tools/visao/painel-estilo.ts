// claude---(painel)
// CSS do painel F1: coluna fixa à direita, com rolagem; parâmetro alterado e não salvo em âmbar.
export const ESTILO = `
#painel-f1 { position: fixed; top: 12px; right: 12px; width: 360px; max-height: calc(100vh - 24px); overflow-y: auto;
  z-index: 20; display: none; font: 12px/1.4 Consolas, monospace; }
#painel-f1 .painel-status { color: #e8e8e8; background: rgba(0, 0, 0, 0.55); padding: 6px 10px; border-radius: 6px;
  margin-bottom: 6px; white-space: pre-wrap; }
#painel-f1 .painel-ajuda { color: #b8c4d0; font-size: 11px; }
#painel-f1 .painel-alterado .tp-lblv_l { color: #ffb04a; }
#painel-f1 .painel-alterado .tp-lblv_l::after { content: ' *'; }
#painel-f1 .painel-campo { width: 70px; margin-left: 4px; background: #2b2d36; color: #e8e8e8; border: 1px solid #444; font: inherit; }
#painel-f1 .painel-fora .tp-lblv_l { color: #ff8a8a; }
#painel-f1 .painel-fora .tp-lblv_l::after { content: ' fora da faixa medida'; }
`;
