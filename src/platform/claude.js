// Optionale Claude-Artefakt-Integration. Ohne Claude sind alle Funktionen No-ops.
const C = () => globalThis.claude;
export const inClaude = () => !!C()?.use;
export const hotData = () => C()?.hot?.data;
export const registerHot = getter => { try { C()?.hot?.snapshot?.(getter); } catch { } };
export const boot = start => { const h = C()?.hot; if (h?.ready) h.ready(start); else start(); };
