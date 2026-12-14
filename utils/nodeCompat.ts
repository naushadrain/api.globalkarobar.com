// Node.js 25+ removed `buffer.SlowBuffer`. The `buffer-equal-constant-time`
// package (used by jsonwebtoken -> jws -> jwa, and firebase-admin) reads
// `SlowBuffer.prototype` at load time and crashes without it, which breaks
// every route file that imports auth. Restore a stub before anything loads it.
// Must be the first import in app/app.ts.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const bufferModule = require("buffer");
if (!bufferModule.SlowBuffer) {
  function SlowBuffer() {}
  SlowBuffer.prototype = Object.create(Buffer.prototype);
  bufferModule.SlowBuffer = SlowBuffer;
}
