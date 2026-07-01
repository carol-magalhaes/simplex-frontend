# Auditoria rápida do backend

O backend reenviado já contém o loop do Simplex e o serviço `GraphService`.

Endpoint principal usado pelo frontend:

```txt
POST /simplex/solve
```

Campos aproveitados automaticamente pelo frontend quando presentes:

- `data.solution`
- `data.optimalValue`
- `data.iterationsCount`
- `data.graphData`
- `data.hasMultipleSolutions`
- `data.initialTableau`
- `data.finalTableau`
- `data.iterations`

A tela foi ajustada para não mostrar mensagens técnicas de integração ao usuário final.
