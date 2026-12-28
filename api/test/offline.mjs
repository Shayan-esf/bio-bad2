// Loaded only by the API test runner. Mocked providers can still supply their own transports.
import { MockAgent, setGlobalDispatcher } from 'undici';

import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setEnvValue } from '../kernel/config.js';

// Imported stores resolve DATA_DIR at module load. Never test against a real deployment.
const scratch = mkdtempSync(join(tmpdir(), 'opengym-test-'));
setEnvValue('DATA_DIR', scratch);
process.once('exit', () => rmSync(scratch, { recursive: true, force: true }));

const isolated = new MockAgent();
isolated.disableNetConnect();
isolated.enableNetConnect(/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/);
setGlobalDispatcher(isolated);
