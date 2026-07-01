# Alterações do frontend

## Ajuste visual do gráfico

- Reduzi a caixa do ponto ótimo para um rótulo compacto.
- O marcador ótimo usa um anel laranja menor, sem cobrir os vértices ao redor.
- A linha guia do rótulo ficou mais discreta.
- Os vértices continuam visíveis quando coincidem com a solução ótima ou inteira.

## Suporte a mais variáveis

- A tela do solver permite adicionar e remover variáveis de decisão diretamente na função objetivo.
- As restrições se adaptam automaticamente ao número de variáveis.
- A aba de região de viabilidade só aparece quando o problema possui exatamente 2 variáveis.

## Integração transparente

- As mensagens técnicas de integração foram removidas da interface.
- Login, cadastro e solver continuam usando a API configurada em `VITE_API_BASE_URL`.
- Quando a resposta traz solução e dados gráficos, a tela exibe o resultado normalmente, sem rótulos técnicos.
