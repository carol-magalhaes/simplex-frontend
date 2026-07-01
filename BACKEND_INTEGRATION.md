# Integração do solver

Esta versão do frontend consome o endpoint `POST /simplex/solve` de forma transparente para o usuário.

## Comportamento da interface

- A interface não exibe aba, etiqueta ou aviso técnico sobre backend.
- Quando a API retorna `solution`, `optimalValue` e `graphData`, esses dados são usados automaticamente nos cards e no gráfico.
- Se a API estiver indisponível durante uma demonstração, o cálculo local continua sendo usado para evitar que a tela quebre.
- O método gráfico continua disponível apenas para problemas com exatamente 2 variáveis de decisão.

## URL da API

Configure no `.env` do frontend:

```env
VITE_API_BASE_URL=http://localhost:3333
```
