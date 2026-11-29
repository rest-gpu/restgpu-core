import * as React from "react";
import * as JSXRuntime from "react/jsx-runtime";
import * as ReactDOM from "react-dom";

/** Minimal adapter for the isolated public illustration factories.
 * The original Next.js runtime is never loaded or executed.
 */
export function createIllustrationRuntime(factories) {
  const cache = new Map();
  const externals = new Map([
    [43476, JSXRuntime],
    [71645, { ...React, default: React }],
    [74080, { ...ReactDOM, default: ReactDOM }],
    [47167, { env: { NODE_ENV: "production" } }],
  ]);
  function requireIllustration(id) {
    if (externals.has(id)) return externals.get(id);
    if (cache.has(id)) return cache.get(id).exports;
    const factory = factories[id];
    if (!factory) throw new Error(`Unknown illustration module ${id}`);
    const module = { exports: {} };
    cache.set(id, module);
    const api = {
      g: globalThis,
      i: requireIllustration,
      r: requireIllustration,
      s(values) {
        for (let i = 0; i < values.length; i += 3) {
          const [key, mode, value] = values.slice(i, i + 3);
          Object.defineProperty(module.exports, key, {
            enumerable: true,
            get: mode === 0 ? () => value : value,
          });
        }
      },
      n(namespace) {
        module.exports = namespace;
      },
      v(value) {
        module.exports = value;
      },
    };
    factory(api, module, module.exports);
    return module.exports;
  }
  return requireIllustration;
}
