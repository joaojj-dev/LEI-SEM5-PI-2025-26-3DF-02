// Benchmark script to US4.3.1

const baseUrl = process.env.SCHEDULING_BASE_URL?.replace(/\/$/, '') || 'http://localhost:5000/api/pp';

const scenario = {
  description: 'Tight window forces multi-crane to reduce delay',
  payload: {
    vessels: [
      {
        vessel_id: 1,
        arrival: '2026-05-19T09:00:00Z',
        desired_departure: '2026-05-19T09:40:00Z',
        operations: [
          { type: 'unloading', duration: 40, storage_area_id: 1, containers: 200 },
          { type: 'loading', duration: 40, storage_area_id: 1, containers: 200 }
        ]
      },
      {
        vessel_id: 2,
        arrival: '2026-05-19T09:05:00Z',
        desired_departure: '2026-05-19T09:40:00Z',
        operations: [
          { type: 'loading', duration: 35, storage_area_id: 1, containers: 120 }
        ]
      }
    ],
    docks: [{ id: 1 }],
    cranes: [
      { id: 'CR-1' },
      { id: 'CR-2' }
    ],
    staff: [
      { id: 'ST-1', qualifications: ['Crane'] },
      { id: 'ST-2', qualifications: ['Crane'] }
    ],
    storage_areas: [
      { id: 1, capacity: 1000, served_docks: [1] }
    ],
    time_limit_seconds: 3
  }
};

const gaParams = {
  population: 40,
  generations: 60,
  mutation_rate: 0.1,
  crossover_rate: 0.8,
  time_budget: 3
};

const endpoints = [
  { name: 'optimal', url: `${baseUrl}/vessel-scheduling`, buildPayload: base => base },
  { name: 'greedy', url: `${baseUrl}/vessel-scheduling-greedy`, buildPayload: base => base },
  { name: 'multi-crane', url: `${baseUrl}/vessel-scheduling-multi-crane`, buildPayload: base => base },
  { name: 'genetic-single', url: `${baseUrl}/vessel-scheduling-genetic`, buildPayload: base => ({ ...base, params: { ...gaParams, mode: 'single' } }) },
  { name: 'genetic-multi', url: `${baseUrl}/vessel-scheduling-genetic`, buildPayload: base => ({ ...base, params: { ...gaParams, mode: 'multi' } }) }
];

async function postJson(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${url} -> ${res.status} ${res.statusText}: ${text}`);
  }
  return res.json();
}

function summarize(name, response) {
  const delay = response.total_delay_minutes ?? response.totalDelayMinutes ?? response.metrics?.single_crane?.total_delay_minutes ?? 0;
  const time = response.computation_time_seconds ?? response.computationTimeSeconds ?? response.metrics?.single_crane?.computation_time_seconds ?? 0;
  const multiNeeded = response.multi_crane_needed ?? response.multiCraneNeeded ?? false;
  const status = response.status ?? response.message ?? 'ok';
  return { algorithm: name, status, delay, time, multiNeeded };
}

async function run() {
  console.log(`Running benchmark against ${baseUrl}`);
  console.log(`Scenario: ${scenario.description}`);
  const results = [];
  for (const ep of endpoints) {
    const payload = ep.buildPayload(structuredClone(scenario.payload));
    try {
      const response = await postJson(ep.url, payload);
      results.push(summarize(ep.name, response));
    } catch (err) {
      results.push({ algorithm: ep.name, status: `ERROR: ${err.message}`, delay: null, time: null, multiNeeded: null });
    }
  }
  console.table(results);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
