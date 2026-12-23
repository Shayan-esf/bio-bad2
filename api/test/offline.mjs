// Loaded only by the API test runner. Mocked providers can still supply their own transports.
import { MockAgent, setGlobalDispatcher } from 'undici';

const isolated = new MockAgent();
isolated.disableNetConnect();
isolated.enableNetConnect(/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/);
setGlobalDispatcher(isolated);
