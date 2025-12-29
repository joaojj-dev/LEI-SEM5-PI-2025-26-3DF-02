Benchmarking GA vs existing algorithms
======================================

**Goal:**
- Demonstrate the acceptance criterion “Performance and result quality (total delay, computation time) must be comparable against existing algorithms.”

**How to run:**
```
SCHEDULING_BASE_URL=http://localhost:5000/api/pp node prolog/scripts/genetic_comparison.js
```
or
```
node prolog/scripts/genetic_comparison.js
```

**What it does:**
- Uses a tight-window scenario where multi-crane can reduce delay.
- Calls:
  - optimal (EDD)
  - greedy (FCFS)
  - multi-crane heuristic
  - genetic (single mode)
  - genetic (multi mode)
- Prints a table with status, total delay, computation time, and whether multi-crane was needed.

**Acceptance check**
- GA results (delay and computation time) should be in the same ballpark as greedy/multi-crane for this scenario.
- In cases where multi-crane is beneficial, genetic-multi should match or beat greedy/optimal on delay while keeping computation time similar (sub-second for this test).
- If you change the scenario durations/deadlines, ensure GA does not degrade delay relative to the baseline algorithms.

**Validation:**
![Benchmark Validation](Benchmark_validation.png)