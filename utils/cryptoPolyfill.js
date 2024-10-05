// utils/cryptoPolyfill.js

if (typeof globalThis === 'undefined') {
  // Fallback for older environments
  var globalThis =
    typeof window !== 'undefined'
      ? window
      : typeof global !== 'undefined'
        ? global
        : this;
}

if (typeof globalThis.crypto === 'undefined') {
  globalThis.crypto = {};
}

if (typeof globalThis.crypto.randomUUID !== 'function') {
  globalThis.crypto.randomUUID = function () {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(
      /[xy]/g,
      function (c) {
        const r = (Math.random() * 16) | 0,
          v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      }
    );
  };
}

// Ensure crypto is available on global object for older Node.js versions
if (typeof global !== 'undefined' && typeof global.crypto === 'undefined') {
  global.crypto = globalThis.crypto;
}
