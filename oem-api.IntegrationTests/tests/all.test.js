import './helpers/loadEnv.js';
// Aggregator to force execution of all integration specs
import './incident-types.test.js';
import './vessel-visit-executions.test.js';
import './complementary-tasks.test.js';

import { after } from 'node:test';

after(() => {
  setTimeout(() => process.exit(0), 1000);
});
