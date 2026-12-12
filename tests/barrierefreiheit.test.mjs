// Barrierefreiheit der Seiten, statisch geprüft (Plan skills-nutzen-abschluss 4.3 bis 4.5). Aufruf: node --test tests/
// Sprunglink (WCAG 2.4.1), Textalternativen (1.1.1, leeres alt nur für bewusst dekorative Bilder), Untertitel der
// Demo-Folgen (1.2.2) samt Dateien je Folge.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const lesen = (f) => readFileSync(join(root, f), 'utf8');
// Die Präsentation (praesentation/) beginnt mit <main> und hat keine Navigation davor; ein Sprunglink hätte nichts zu überspringen.
const SEITEN = readdirSync(root).filter((f) => f.endsWith('.html'));

test('Jede Seite beginnt mit dem Sprunglink auf <main id="main">', () => {
  assert.ok(SEITEN.length >= 9, `nur ${SEITEN.length} Seiten gefunden`);
  for (const f of SEITEN) {
    const html = lesen(f);
    const body = html.slice(html.indexOf('<body'));
    const erstesElement = body.slice(body.indexOf('>') + 1).trimStart();
    assert.match(erstesElement, /^<a class="skip" href="#main">Zum Inhalt<\/a>/, `${f}: Sprunglink fehlt oder steht nicht am Anfang`);
    assert.match(html, /<main id="main"[\s>]/, `${f}: <main id="main"> fehlt`);
  }
});

/** Leeres alt nur, wo das Bild nichts Eigenes sagt: Logo neben dem Text im Markenlink, Platzhalter der Lightbox
 * (alt kommt per Skript aus der Galerie), Logo neben dem Namen im Abspann der Präsentation. */
function dekorativ(tag, kontext) {
  if (/data-lb-img/.test(tag)) return true;
  if (/logo\.svg/.test(tag) && /SovereignMind/.test(kontext)) return true;
  return false;
}

test('Jedes Bild hat ein alt; leer nur bei dekorativen Bildern', () => {
  for (const f of [...SEITEN, 'praesentation/index.html']) {
    const html = lesen(f);
    for (const m of html.matchAll(/<img\b[^>]*>/g)) {
      const tag = m[0];
      assert.match(tag, /\balt="/, `${f}: <img> ohne alt: ${tag}`);
      if (/\balt=""/.test(tag)) {
        const kontext = html.slice(m.index - 120, m.index + tag.length + 120);
        assert.ok(dekorativ(tag, kontext), `${f}: leeres alt bei einem Bild mit Inhalt: ${tag}`);
      }
    }
  }
});

test('Hell- und Dunkelvariante der Architekturgrafik haben dieselbe Beschreibung', () => {
  const html = lesen('on-premise-ki.html');
  const hell = html.match(/architektur-hell\.svg" alt="([^"]+)"/)?.[1];
  const dunkel = html.match(/architektur-dunkel\.svg" alt="([^"]+)"/)?.[1];
  assert.ok(hell, 'helle Variante ohne alt');
  assert.equal(dunkel, hell);
});

const FOLGEN = [...lesen('index.html').matchAll(/<a href="(assets\/video\/demo\/[^"]+)\.mp4" data-folge="([^"]+)">/g)].map((m) => ({ pfad: m[1], name: m[2] }));

test('Demo-Folgen 01 bis 16: jede verlinkte Folge hat Video, Vorschaubild und Untertitel; 00 fehlt', () => {
  assert.deepEqual(FOLGEN.map((f) => f.name.slice(0, 2)), Array.from({ length: 16 }, (_, i) => String(i + 1).padStart(2, '0')));
  for (const { pfad } of FOLGEN) {
    for (const endung of ['mp4', 'webp', 'de.vtt']) assert.ok(existsSync(join(root, `${pfad}.${endung}`)), `${pfad}.${endung} fehlt`);
  }
  assert.match(lesen('index.html'), /<track kind="subtitles" src="assets\/video\/demo\/01-[^"]+\.de\.vtt" srclang="de" label="Deutsch" default>/);
});

test('Demo-Folgen: keine Datei über 20 MB und keine verwaisten Dateien', () => {
  const dateien = readdirSync(join(root, 'assets/video/demo'));
  assert.equal(dateien.length, FOLGEN.length * 3, 'Dateien ohne verlinkte Folge in assets/video/demo');
  for (const d of dateien) assert.ok(statSync(join(root, 'assets/video/demo', d)).size <= 20 * 1024 * 1024, `${d} ist größer als 20 MB`);
});

test('Demo-Folgen: Untertitel sind nicht leer und überlappen nicht', () => {
  const sek = (h, m, s, ms) => Number(h) * 3600 + Number(m) * 60 + Number(s) + Number(ms) / 1000;
  for (const { pfad } of FOLGEN) {
    const vtt = lesen(`${pfad}.de.vtt`).replace(/\r\n/g, '\n');
    assert.match(vtt, /^WEBVTT\n/, pfad);
    const cues = [...vtt.matchAll(/(\d\d):(\d\d):(\d\d)\.(\d{3}) --> (\d\d):(\d\d):(\d\d)\.(\d{3})\n(.+)/g)];
    assert.ok(cues.length > 0, `${pfad}: keine Untertitel`);
    let ende = 0;
    for (const c of cues) {
      const von = sek(c[1], c[2], c[3], c[4]);
      const bis = sek(c[5], c[6], c[7], c[8]);
      assert.ok(bis > von, `${pfad}: Untertitel endet vor dem Anfang: ${c[0]}`);
      assert.ok(von >= ende - 0.001, `${pfad}: Untertitel überlappen: ${c[0]}`);
      assert.ok(c[9].trim().length > 0, `${pfad}: leerer Untertitel`);
      ende = bis;
    }
  }
});
