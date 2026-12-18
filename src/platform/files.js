// Datei-Export: im Browser per Download-Link, im Claude-Artefakt per downloads-Capability.
import { inClaude } from './claude.js';
export async function saveTextFile(filename, text, mime = 'application/json') {
  if (inClaude()) {
    let d = null;
    try { d = await globalThis.claude.use('downloads'); } catch { }
    if (!d) throw new Error('unavailable');
    await d.save({ filename, data: text });
    return true;
  }
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement('a'); a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return true;
}
export async function copyText(text) { await navigator.clipboard.writeText(text); }
// Teilen: Web Share API (mit Datei, sonst Text) → sonst null, damit der Aufrufer auf Download/Kopieren ausweicht.
export async function shareTextFile(filename, text, title) {
  const nav = globalThis.navigator;
  if (!nav?.share) return null;
  try {
    const file = new File([text], filename, { type: 'application/json' });
    if (nav.canShare?.({ files: [file] })) { await nav.share({ files: [file], title, text: title }); return 'file'; }
    await nav.share({ title, text }); return 'text';
  } catch (e) {
    if (e?.name === 'AbortError') return 'abort';
    return null;
  }
}
