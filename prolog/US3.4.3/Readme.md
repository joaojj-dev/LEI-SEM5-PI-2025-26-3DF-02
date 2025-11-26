# US 3.4.3 - Análise de Complexidade do Algoritmo de Scheduling

Relatório técnico e payloads de benchmark para o motor de scheduling em Prolog (heurística EDD).

## Como testar os payloads desta pasta com o algoritmo EDD
1. **Inicie o servidor Prolog** (porta 5000):
   - PowerShell:
     ```powershell
     cd .\prolog
     & "C:\Program Files\swipl\bin\swipl.exe" -s vessel_scheduling_server.pl
     ```
   - bash:
     ```bash
     cd prolog
     swipl -s vessel_scheduling_server.pl
     ```
2. **Envie um payload** para o endpoint EDD `/api/pp/vessel-scheduling`:
   - PowerShell:
     ```powershell
     $body = Get-Content .\prolog\US3.4.3\payload-small.json -Raw
     Invoke-WebRequest -Method Post -Uri http://localhost:5000/api/pp/vessel-scheduling `
       -Body $body -ContentType 'application/json'
     ```
   - bash (curl):
     ```bash
     curl -X POST http://localhost:5000/api/pp/vessel-scheduling \
       -H 'Content-Type: application/json' \
       --data @prolog/US3.4.3/payload-small.json
     ```
   Troque o ficheiro para `payload-medium.json` ou `payload-large.json` para testar os outros cenários.
3. **Métricas a observar**: `status`, `total_delay`, `warnings`, `schedule` e `computation_time_seconds`.
4. **Registo**: guarde as medições em `prolog/US3.4.3/run-results.csv` se quiser comparar execuções.

## Contexto e algoritmo
- Problema: agendar operações de navios atribuindo cais, gruas, staff e áreas de armazenamento, respeitando disponibilidade, qualificações e compatibilidades.
- Heurística EDD: ordena navios por `estimated_departure` e atribui a primeira combinação viável de recursos por operação (`find_available_resources/8`), atualizando o estado após cada alocação.
- Endpoint de comparação: `/api/pp/vessel-scheduling-greedy` (FCFS) disponível no mesmo servidor.

## Complexidade (resumo)
- Temporal: O(O x D x C x S) no pior caso; na prática tende a O(O x C) quando `ServedDocks` e filtros de qualificação reduzem candidatos.
- Espacial: O(O + D + C + S) para o estado dos recursos e plano gerado.

## Resultados experimentais (24-11-2025)
Ambiente: SWI-Prolog 9.2.9 em Windows 11. Payloads desta pasta (2, 5 e 10 navios). Valores de tempo incluem warm-up da primeira chamada.

| Cenário        | Algoritmo         | Navios | Operações | Tempo (ms) | Total Delay | Warnings |
|----------------|-------------------|--------|-----------|------------|-------------|----------|
| payload-small  | EDD-Based Optimal | 2      | 4         | 954,47     | 0           | 1        |
| payload-small  | FCFS Greedy       | 2      | 4         | 69,59      | 0           | 1        |
| payload-medium | EDD-Based Optimal | 5      | 10        | 69,70      | 0           | 7        |
| payload-medium | FCFS Greedy       | 5      | 10        | 73,00      | 0           | 7        |
| payload-large  | EDD-Based Optimal | 10     | 20        | 73,44      | 0           | 17       |
| payload-large  | FCFS Greedy       | 10     | 20        | 73,96      | 0           | 17       |


