// Kleine, framework-freie Hilfsfunktionen
export const uid = (p = 'x') => p + '-' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
export const sgn = n => (n == null || isNaN(n) ? '—' : (n >= 0 ? '+' : '') + n);
export const clone = o => JSON.parse(JSON.stringify(o));
export const todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
