// Datenschutz-Aussagen: keine absoluten Zusagen ("verlässt nie", "keine Verbindung") ohne den Zusatz "im Standard"/"standardmäßig".
// Hintergrund: Der Betreiber kann eine externe KI bewusst freigeben (Plan ki-anbindung-waehlbar). Aufruf: node --test tests/*.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const seiten = [
  ...readdirSync(root).filter((f) => f.endsWith('.html')),
  ...readdirSync(join(root, 'en')).map((f) => `en/${f}`),
  'praesentation/index.html',
  'llms.txt',
];
const VERBOTEN = [/nie verlässt/i, /verlässt nie/i, /verlassen nie/i, /nichts verlässt/i, /never leaves/i, /nothing leaves/i];

test('Keine absolute Zusage „verlässt nie“ auf Seiten, Präsentation und llms.txt', () => {
  for (const f of seiten) {
    const text = readFileSync(join(root, f), 'utf8');
    for (const re of VERBOTEN) assert.ok(!re.test(text), `${f}: ${re}`);
  }
});

test('Cloud-KI wird nur mit „im Standard“ bzw. „standardmäßig“ als abwesend beschrieben', () => {
  for (const f of ['index.html', 'on-premise-ki.html', 'vergleich.html', 'llms.txt', 'praesentation/index.html']) {
    const text = readFileSync(join(root, f), 'utf8');
    assert.ok(/im Standard|standardmäßig/i.test(text), `${f}: kein Zusatz „im Standard“`);
    for (const m of text.matchAll(/[^.<>]{0,60}(keine|ohne) Anbindung an Cloud-KI[^.<>]{0,40}/gi)) {
      const umfeld = text.slice(Math.max(0, m.index - 80), m.index + m[0].length + 80);
      assert.ok(/Standard|standardmäßig|solange|ausdrücklich|ab Werk/i.test(umfeld), `${f}: „${m[0].trim()}“ ohne Zusatz`);
    }
  }
});

test('Die Seite „Ihre KI, Ihre Wahl“ nennt die Sperre ab Werk, die Freigabe und den Stand', () => {
  const s = readFileSync(join(root, 'on-premise-ki.html'), 'utf8');
  assert.match(s, /id="ki-wahl"/);
  assert.match(s, /Ab Werk gesperrt/);
  assert.match(s, /noch nicht zum Einsatz freigegeben/);
  const en = readFileSync(join(root, 'en/on-premise-ki.html'), 'utf8');
  assert.match(en, /id="ki-wahl"/);
  assert.match(en, /Locked by default/);
});
