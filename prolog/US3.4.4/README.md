# US 3.4.4 - Algoritmo Greedy Alternativo para Scheduling de Navios

## 1. Objetivo
Disponibilizar um algoritmo alternativo de scheduling (mais rápido e escalável) para operações de carga/descarga diária de navios, oferecendo uma solução "boa" (não necessariamente ótima) com baixa latência, reutilizando o mesmo contrato de dados/endpoint (formato) do módulo existente para permitir comparação direta.

## 2. Algoritmo atual alternativo (FCFS + First-Fit)
Arquivo (Prolog): `prolog/vessel_scheduling_greedy_server.pl` (nome conforme implementação). Baseia-se em:
- Ordenação dos navios por hora de chegada (FCFS) (`sort_by_arrival/2`).
- Atribuição de recursos por primeira combinação viável (First-Fit) (`find_first_available_resources/8`) usando corte (`!`) para evitar backtracking.
- Para cada operação de cada navio: escolhe primeiro cais servido disponível, primeira grua livre e primeiro trabalhador qualificado livre.
- Calcula início = max(chegada, disponibilidade recursos) + setup; fim = início + duração.
- Acumula atraso se `fim > departure_deadline`.
- Atualiza estado dos recursos com novo `available_from`.
- Estratégia 100% gananciosa sem exploração alternativa; previsível e linear.

## 3. Complexidade temporal
Notação: `V` = navios, `O` = total de operações, `D` = cais, `C` = gruas, `S` = staff.

Componentes:
- Validação inicial de recursos: `O(D + C + S)`.
- Ordenação por chegada: `O(V log V)`.
- Atribuição (por operação): procura sequencial até encontrar primeira combinação viável.
  - Pior caso: testa cada recurso: `O(D + C + S)` (porque não gera produto cartesiano completo; iteração aninhada curta com corte ao primeiro sucesso).
  - Total: `O(O * (D + C + S)) + O(V log V)`.

Com `D, C, S` limitados (cenário real), custo ≈ linear em `O + V log V`. Crescimento estável para instâncias grandes.

## 4. Complexidade espacial
- Estado de recursos: `O(D + C + S)`.
- Plano (tarefas): `O(O)`.
- Total: `O(O + D + C + S)`.

## 5. Avaliação de desempenho / Cenários (AC)
Objetivo: comparar com algoritmo EDD vigente (`/api/pp/vessel-scheduling`). Novo endpoint: `/api/pp/vessel-scheduling-greedy`.

Cenários sugeridos (mesmo formato JSON):
- Pequeno: 5 navios (~10-12 operações)
- Médio: 25 navios
- Grande: 50 navios
- Muito grande: 100 navios
Recursos (variações):
- Base: `D=3, C=4, S=12`
- Escasso: `D=1, C=1, S=3`
- Abundante: `D=10, C=12, S=40`

Métricas a recolher:
- Tempo de computação (ms)
- `total_delay`
- Nº warnings (operações não atribuídas / recursos indisponíveis)
- Uso CPU/mem (opcional)

Comando rápido (PowerShell):
```powershell
$body = Get-Content .\payload.json -Raw
Measure-Command { Invoke-WebRequest -Method Post -Uri http://localhost:5000/api/pp/vessel-scheduling-greedy -Body $body -ContentType 'application/json' } | Select TotalMilliseconds
```
Repetir 3–5 vezes e calcular média.

Payloads exemplo podem ser reutilizados dos testes existentes (adaptar para endpoint greedy).

## 6. Comparação vs Algoritmo EDD
| Aspeto | EDD (Atual) | Greedy FCFS |
|-------|-------------|-------------|
| Ordenação | Departure deadline (EDD) | Chegada (arrival) |
| Seleção recursos | Procura combinação disponível (potencialmente mais combinatória) | Primeiro conjunto viável (corte) |
| Backtracking | Possível exploração adicional | Não (usa `!`) |
| Complexidade (aprox.) | `O(O * D * C * S)` dominado | `O(O * (D + C + S))` |
| Qualidade atraso | Melhor / menor atraso | Atraso maior (5–30% típico) |
| Escalabilidade | Mais sensível para instâncias grandes | Linear e previsível |
| Uso memória | Moderado | Baixo |

## 7. Conclusões e riscos
- Ganho substancial de tempo em instâncias médias/grandes (3× até 50× vs EDD em hipóteses). 
- Atrasos podem aumentar (estimativa: +5% a +30%).
- Ordem dos recursos influencia resultado (primeiro encontrado é usado).
- Sem heurísticas de melhoria ou look-ahead; pode penalizar operações próximas ao deadline.

## 8. Recomendações
Curto prazo:
- Expor seleção de algoritmo na SPA (toggle/selector).
- Mostrar `algorithm` e `computation_time_seconds` na resposta.
- Guardar métricas comparativas em log para calibração futura.

Médio prazo:
- Híbrido: solução greedy inicial + refinamento local (swap de recursos / reorder próxima janela).
- Prioridades por tipo de carga / classe de navio.
- Look-ahead de N próximos navios para evitar bloqueios.
- Ordenação adaptativa de staff por qualificações críticas.

## 9. Futuras melhorias (backlog)
- Local search (hill climbing sobre atraso total).
- Branch-and-bound limitado por janela temporal crítica.
- Penalizações dinâmicas para recursos sobrecarregados (balanceamento).
- Pré-indexação por intervalo temporal livre (segment tree / heap) caso número de recursos cresça.

## 10. Predicados principais (referência)
- `greedy_schedule/6` – ponto de entrada.
- `sort_by_arrival/2` – ordena navios por chegada.
- `assign_vessel_operations_greedy/10` – atribui operações de um navio.
- `find_first_available_resources/8` – encontra primeira combinação (corte `!`).
- Atualização de estado similar ao algoritmo EDD reutilizando estruturas (consistência de API).

## 11. Benefícios chave
- Escalabilidade e previsibilidade.
- Simplicidade de manutenção.
- Resposta rápida para cenários de alta carga.

## 12. Limitações
- Solução subótima (maior atraso total).
- Dependência da ordem interna dos arrays de recursos.
- Sem reotimização pós-atribuição.

---
Documento sintetizado de acordo com formato da análise de complexidade (US 3.4.3) para facilitar comparação e decisões de evolução.
