# US 3.4.3 - Analise de complexidade do algoritmo de scheduling

## 1. Objetivo
Avaliar escalabilidade, viabilidade e eficiencia do motor de scheduling (Prolog) e resumir os achados num relatorio tecnico curto para suportar otimizacoes ou heuristicas futuras.

## 2. Algoritmo atual (prolog/vessel_scheduling_server.pl)
- Ordena navios por EDD (`sort_by_edd/2`).
- Percorre cada operacao de cada navio e procura a primeira combinacao disponivel (cais, grua, trabalhador) que respeite disponibilidade, qualificacao e armazenamento (`find_available_resources/8`), agora com pre-filtro por disponibilidade e ordenacao crescente de `available_from`.
- Atualiza o estado dos recursos com a hora de fim e acumula atrasos (`update_resource_state/6`).
- Estrategia gananciosa: privilegia tempo de resposta e nao explora o espaco completo de planeamentos; nao garante o otimo global.

## 3. Complexidade temporal
Notacao: `V` = numero de navios, `O` = total de operacoes, `D` = cais, `C` = gruas, `S` = trabalhadores, `SA` = areas de armazenamento.

- Validacao de recursos: `O(D + C + S + SA)`.
- Ordenacao EDD: `O(V log V)`.
- Atribuicao de operacoes:
  - `find_available_resources/8` testa combinacoes `cais x grua x staff` ate achar a primeira viavel: `O(D * C * S)` no pior caso (menor se `ServedDocks` restringe cais ou se a primeira combinacao ja serve).
  - Atualizacao das listas de recursos: `O(D + C + S)`.
  - Total atribuicao: `O(O * (D * C * S + D + C + S))`, dominado por `O(O * D * C * S)`.

**Escalabilidade**
- Com `D`, `C`, `S` limitados (cenario habitual de porto), o custo e praticamente linear no numero de operacoes: `O(O) + O(V log V)`.
- Se o numero de recursos crescer muito, o termo `D * C * S` domina e o tempo cresce de forma polinomial; basta existir uma combinacao viavel cedo para reduzir o custo real.

## 4. Complexidade espacial
- Estado de recursos: `O(D + C + S)`.
- Plano gerado: `O(O)` (uma tarefa por operacao).
- Total: `O(O + D + C + S)`.

## 5. Avaliacao de desempenho (AC: diferentes tamanhos de problema)
1) **Arranque**: iniciar o servidor Prolog (ver `prolog/README.md`).  
2) **Cenarios sugeridos** (chegadas/partidas coerentes):
   - Navios/operacoes: 5, 25, 50, 100 (2-3 operacoes por navio).
   - Recursos:  
     - Base: `D=3`, `C=4`, `S=12`.  
     - Escasso: `D=1`, `C=1`, `S=3`.  
     - Abundante: `D=10`, `C=12`, `S=40`.
3) **Metricas a recolher**: tempo de resposta end-to-end, CPU/memoria, `total_delay`, numero de `warnings`.
4) **Como medir rapidamente (PowerShell)**:
   ```powershell
   $body = Get-Content .\\payload.json -Raw
   Measure-Command { Invoke-WebRequest -Method Post -Uri http://localhost:5000/api/pp/vessel-scheduling -Body $body -ContentType 'application/json' } | Select TotalMilliseconds
   ```
   Repetir 3-5 vezes por cenario e registar media/desvio.
5) **Registo de resultados**: tabela `[cenario, V, O, D, C, S, ms_medios, max_delay, warnings]` anexada aqui ou em CSV.

**Payloads exemplo** (corpo JSON para o endpoint Prolog):
- `Docs/SprintB/UserStories/US3.4.3/payload-small.json` (2 navios).
- `Docs/SprintB/UserStories/US3.4.3/payload-medium.json` (5 navios).
- `Docs/SprintB/UserStories/US3.4.3/payload-large.json` (10 navios).
Use `Get-Content <ficheiro> -Raw` com o comando acima para testar cada cenario.

## 6. Conclusoes e riscos
- Estrategia gananciosa evita explosao combinatoria e oferece resposta rapida, mas pode nao minimizar atraso total.
- Fator de custo dominante: `D * C * S` por operacao; limitar cais candidatos (`ServedDocks`) e filtrar staff por qualificacao reduz o espaco de busca efetivo.
- Nao existe poda temporal sofisticada: se muitos recursos estao ocupados, testa combinacoes ate encontrar a primeira viavel.

## 7. Recomendacoes
- Prefiltrar recursos por disponibilidade minima antes de combinar (`available_from <= chegada`) ou indexar recursos livres para reduzir `D * C * S` (ja aplicado no codigo).
- Ordenar staff/gruas por `available_from` para encontrar a primeira combinacao viavel mais cedo (ja aplicado no codigo).
- Se for preciso optimalidade, adicionar busca limitada ou heuristicas (ex.: branch-and-bound sobre atraso acumulado) a partir do plano atual.
