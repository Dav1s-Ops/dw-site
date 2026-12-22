/*
Server-only stand-in for gsap, gsap/* plugins and @gsap/react. 
Real GSAP starts a setTimeout ticker when imported without a DOM, which workerd forbids in global scope (breaks the Cloudflare prerender). 
Aliased in astro.config.mjs for non-client Vite environments only. The browser bundle still gets real GSAP.
*/
const stub: any = new Proxy(function () {}, {
  get: (_t, key) => (key === 'then' ? undefined : stub),
  apply: () => stub,
  construct: () => stub,
});

export const gsap = stub;
// Matches the real hook's return shape so `const { contextSafe } = useGSAP(...)` works on the server.
export const useGSAP = () => ({ context: stub, contextSafe: <T>(fn: T) => fn });
export const ScrambleTextPlugin = stub;
export const TextPlugin = stub;
export default stub;
