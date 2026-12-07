import client = require('./lib/index.js');
type WS = client.default;
declare const WS: typeof client.default;

export * from './lib/index.js';
export { WS as default };
