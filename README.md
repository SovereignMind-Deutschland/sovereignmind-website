# SovereignMind – Produkt- und Download-Seite

Statische Seite ohne Build-Schritt, ausgeliefert über GitHub Pages.

| Seite | Inhalt |
| --- | --- |
| `index.html` | Produkt, Funktionen, Assistenten, Architektur, **Betrieb im Alltag** (Tray-App, Linux-Kommando `sovereignmind` mit Mock von `status`), **Demo-Folgen** 01 bis 16 als Karussell (`assets/video/demo/`: je MP4, Vorschaubild, deutsche Untertitel als VTT; erzeugt mit `node scripts/demo-video-website.mjs` im Support-Repo, `#folge-05` verlinkt eine Folge), Screenshots, Kontakt |
| `install.sh`, `install.ps1` | Skripte der Einzeiler (`curl -fsSL …/install.sh \| sh`, `irm …/install.ps1 \| iex`); **Kopie** aus dem Hauptprojekt, nicht von Hand ändern (siehe Pflege) |
| `schnellstart.html` | Schnellstart in sieben Schritten (Voraussetzungen, Installieren, Demo und Modelle, Dokumente, erste Frage, Anpassen, Weiter) mit Fortschrittsanzeige, Kopier-Knöpfen und HowTo-Schema; englisch `en/schnellstart.html`; Test `tests/schnellstart.test.mjs` |
| `download.html` | Installation für Windows, Linux und macOS (Reiter; macOS ohne Einzeiler: Archiv laden, prüfen, `install.sh`): Einzeiler für die minimale Variante (aus dem GitHub-Release), **Demo** (eine Software, Wahl beim ersten Start; ohne Lizenz, 24 Stunden, nur localhost; Abschnitt `#demo`), Prüfsummen der aktuellen Version, Update, Befehlsübersicht des Linux-Kommandos |
| `wissenspakete.html` | Katalog der Wissenspakete aus `packages/index.json` |
| `vergleich.html` | Sachlicher Vergleich lokal/Cloud, Kostenbeispiel und Rechner aus `assets/kosten.json` (Quellen und Prüfliste: im Hauptprojekt zu klären, `Support/docs/vergleich/` gibt es dort nicht mehr) |
| `api.html` | API-Dokumentation aus `assets/api/openapi.json`: Einleitung, Ablauf, Endpunkte mit Parametern, Antworten und Codebeispielen (curl, C#, Python, JavaScript), Datentypen; Renderer `assets/api-doku.js`, Stile `assets/api-doku.css` |
| `praesentation/` | Präsentation (18 Folien, mit „Ausprobieren“) |

## Sprachen (Deutsch und Englisch)

Deutsch ist die Quelle und bleibt unter der Wurzel-URL; die englischen Seiten liegen unter `en/` (Start, Schnellstart, Download, Vergleich, On-Premise-KI, API-Einleitung). Wissenspaket-Katalog, Impressum, Datenschutz, 404 und Präsentation sind nur deutsch; im englischen Footer sind Rechtstexte als „(German)“ gekennzeichnet.

- **`en/*.html` wird erzeugt, nicht von Hand bearbeitet:** `node scripts/build-i18n.mjs` (ohne Abhängigkeiten) erzeugt `en/` aus den deutschen Seiten und `i18n/en.txt`, pflegt den Sprachumschalter `DE | EN` (zwischen `<!--lang-switch-->`-Markern) und die `hreflang`-Links in den deutschen Seiten und schreibt `sitemap.xml`. Das Ergebnis wird eingecheckt; `pages.yml` bleibt ein reines Kopieren (kein Build beim Ausliefern, `i18n/` wird nicht veröffentlicht).
- **Übersetzungstabelle `i18n/en.txt`:** je Eintrag eine Zeile `> deutscher Text` und eine Zeile `< englischer Text`. Der deutsche Text ist der Schlüssel (Element-Inhalt inklusive Inline-Markup, Leerraum normalisiert). Wird ein deutscher Text geändert, fehlt der Eintrag: `node scripts/build-i18n.mjs --missing` listet die Lücken, der Test schlägt an. Fehlt eine Übersetzung, bleibt der deutsche Text stehen, nie ein Schlüssel. Begriffe wie im App-Glossar (`Support/docs/i18n-glossar.md` im Hauptprojekt).
- **Skripte:** `assets/theme.js` setzt `window.SM` (`en`, `root`, `t(de, en)`); `en/` hat `<html lang="en" data-root="../">`. Texte in `app.js`, `demo.js`, `vergleich.js` kommen über `SM.t(...)`, Pfade über `SM.root`. Englische Zusatzfelder der Kostendaten: `typ_en`, `text_en` in `assets/kosten.json`.
- **Umschalter:** zwei Links in der Navigation, führen zur gleichen Seite der anderen Sprache; auf Seiten ohne englische Fassung ist EN ausgegraut (`<span class="lang-off" aria-disabled="true">`, Hinweis „Only available in German“). Keine Zwangsumleitung, keine Cookies, keine Abfrage der Browsersprache.
- **Neue Seite oder neuer Text:** deutsch schreiben, `node scripts/build-i18n.mjs --missing`, Einträge in `i18n/en.txt` ergänzen, dann `node scripts/build-i18n.mjs`. Neue englische Seite: in `EN_PAGES` (`scripts/build-i18n.mjs`) eintragen.
- Bekannte Grenzen: Screenshots und Demo-Videos sind deutsch; Sprachproben im Beispiel-Chat sprechen auf der englischen Seite mit der Browser-Stimme; der Endpunkt-Katalog der API-Seite (`openapi.json`, `api-doku.js`) bleibt deutsch.

## Lokal ansehen

```bash
python3 -m http.server 8080   # im Repo-Ordner, dann http://localhost:8080
```

## Tests

```bash
node --test "tests/*.test.mjs"   # im Repo-Ordner; Node 20+, keine Abhängigkeiten
```

`tests/download.test.mjs` prüft die Download-Seite ohne Browser: Einzeiler und ihre Adressen (app.js läuft mit Schein-DOM), Skripte vorhanden und identisch mit der Quelle, `downloads.json`, Anker und lokale Links, Drive-Link als „volles Paket“ benannt, Metadaten und `llms.txt`.

`tests/api-doku.test.mjs` prüft den Renderer der API-Seite ohne Browser (Schein-DOM): Markdown-Teilsatz (kein HTML-Durchlass, nur `http(s)`-Links), `$ref`-Auflösung mit Zyklenschutz, Beispiel-Generator und Codebeispiele (curl, C#, Python, JavaScript) für alle Endpunkte der committeten `assets/api/openapi.json`. `tests/` und `scripts/` gelangen nicht auf die veröffentlichte Seite (`pages.yml`). Vor dem Push nach Änderungen an `api-doku.js` oder `openapi.json` ausführen; `assets/api-doku.js`/`.css` danach mit `sync-app-api-doku.py` in die App kopieren (Hauptprojekt).

## Gestaltung und Schrift

Die Seite folgt dem Auftritt „Obsidian“ (Plan: `Support/docs/pläne/design-relaunch/` im Hauptprojekt): Tinte + Petrol, Messing nur für „läuft lokal“, dunkle Kopfzeile und dunkler Hero, Inhalt hell oder dunkel nach Systemwahl mit Umschalter in der Navigation (`assets/theme.js`, dort auch das Mobil-Menü; Architektur-Grafik je Design als eigene SVG), höchstens 6 Navigationseinträge, Gemischtschreibung. Tokens stehen am Anfang von `assets/style.css`. Schrift: Geist Sans und Geist Mono (variabel, SIL OFL, `OFL-Geist.txt` neben den Dateien) in `assets/fonts/`, selbst gehostet; `tests/extern.test.mjs` stellt sicher, dass HTML und CSS keine externe Adresse laden, die Navigation höchstens 6 Einträge hat und jede Seite Skip-Link und eine h1 besitzt. Kunden-App und Admin-Portal teilen sich dieselbe Gestaltung (`theme-standard.css`).

## Impressum und Datenschutz (Anbieterdaten)

`index.html` (Kontakt), `impressum.html` und `datenschutz.html` enthalten nur Platzhalter (`{{PROVIDER_NAME}}`, `{{PROVIDER_STREET}}`, `{{PROVIDER_CITY}}`, `{{PROVIDER_EMAIL}}`, `{{PROVIDER_PHONE}}`, `{{PROVIDER_VAT_ID}}`). Die Anschrift steht nicht im Repo: `pages.yml` setzt sie mit `scripts/render-provider.py` aus den Actions-**Variablen** der Organisation (nicht Secrets) in eine Kopie ein und bricht ab, wenn ein Pflichtwert (Name, Straße, Ort, E-Mail) fehlt. Auch `.well-known/security.txt` (RFC 9116, Meldestelle für Sicherheitslücken) trägt `{{PROVIDER_EMAIL}}` und wird mit eingesetzt; `Expires` jährlich erneuern (`tests/security-txt.test.mjs` schlägt nach Ablauf an). `SECURITY.md` nennt die Adresse direkt und wird nicht veröffentlicht. Lokal zeigt die Seite die Platzhalter; für eine Vorschau mit Testwerten in einer Kopie: `python3 scripts/render-provider.py --test-values <kopie>/index.html <kopie>/impressum.html <kopie>/datenschutz.html`.

## Pflege

- **Vergleichsseite:** Preise und Annahmen nur in `assets/kosten.json` (Stand-Datum wird daraus angezeigt), quartalsweise gegen die Anbieterseiten prüfen; danach im Hauptprojekt `python3 Support/docs/vergleich/kostenmodell.py` und `node Support/docs/vergleich/test-vergleich.mjs` ausführen.

- **Einzeiler-Skripte:** `install.sh` und `install.ps1` im Wurzelordner (Adresse `…/sovereignmind-website/install.sh`, `…/install.ps1`; `pages.yml` kopiert sie mit). Quelle ist `Support/installer/online/` im Hauptprojekt; dort `Support/scripts/sync-website-install.sh --website ../sovereignmind-website` ausführen (entfernt den Plan-Verweis im Kopf und prüft auf interne Pfade, private Adressen und Zugangsdaten; `--check` meldet nur, ob die Kopie aktuell ist). `tests/download.test.mjs` prüft die Kopie gegen die Quelle, wenn das Hauptprojekt daneben liegt. Die Befehle der Seite stehen in `assets/app.js` (`COMMANDS`, `EXTRA_COMMANDS`).
- **Version, Release, Download-Ordner:** nur in `assets/downloads.json` (von Hand oder mit `release-checksums.sh --write` pflegen, sonst zeigt die Seite die alte Version; Prüfsummen werden derzeit bewusst nicht veröffentlicht):
  `version`, `releaseTag` (`v<version>`), `releaseUrl` (Release-Seite auf GitHub, für die manuelle Variante).
  Links müssen mit `https://` beginnen. Fehlt ein Link, blendet der Knopf sich aus. Die Einzeiler brauchen die Datei nicht:
  sie fragen die neueste Version selbst bei GitHub ab. Das ist der letzte Schritt des Release-Ablaufs (`Support/docs/installer-lokal-bauen.md` im Hauptprojekt, `publish-release.sh`).
  Im Release liegen die Dateien der minimalen Variante: Windows-Paket (`SovereignMind-Setup-Minimal-<Version>.zip.NNN`), Linux-Bundle (`sovereignmind-installer-minimal_<Version>_amd64.run.partNN`), macOS-Archiv (`sovereignmind-<Version>-macos-arm64.tar.gz`, Apple Silicon, nicht signiert) und `SHA256SUMS.txt`.
  Die manuellen Befehle in `assets/app.js` mit dem README des Installer-Repos abgleichen.
- **Demo:** Es gibt nur **eine** Software und einen Installer. Der Abschnitt `#demo` in `download.html` beschreibt, was beim ersten Start
  zur Wahl steht („Demo starten“ oder „Mit Lizenz einrichten“), die Grenzen (24 Stunden, ein Sitzplatz, nur localhost, Löschung, Neustart
  möglich, Freischaltung mit Schlüssel) und die öffentlichen Zugangsdaten. Mit dem Plan `docs/pläne/demo-willkommen` im Hauptprojekt
  abgleichen (Phase 6). Die Seite „Demo abgelaufen“ in der App verlinkt auf die Download-Seite der Website (Repository-Variable `DEMO_DOWNLOAD_URL`, im Hauptrepo zu setzen).
- **Hinweis „Entwurf / derzeit nur Demo“:** steht gut sichtbar auf `index.html` und `download.html` (Klasse `note warn`, Attribut
  `data-status-note`) mit demselben Wortlaut wie der Absatz „STAND DER SOFTWARE“ in `Support/installer/EULA.de.txt` und der Willkommensseite
  der App. Ändert sich einer, alle drei anpassen.
- **Linux-Kommando:** Die Befehlstabelle steht in `download.html` (Abschnitt „Bedienung auf der Kommandozeile“), der Mock der
  Ausgabe von `sovereignmind status` in `index.html` (Abschnitt `#betrieb`, Klasse `term`). Der Mock ist Text, kein Bild, und
  zeigt Beispieldaten (Adresse `192.168.0.42`). Ändert sich die Ausgabe von `sovereignmind status` im Hauptprojekt
  (`Support/installer/linux/bin/sovereignmind`), den Mock anpassen.
- **Screenshots:** nach `assets/screenshots/` legen (nur Testdaten, als WebP: `node scripts/png-zu-webp.mjs` wandelt neue PNG um); die Liste der Bilder steht in `assets/app.js` (`SHOTS`).
- **Offen vor Veröffentlichung:** Kontaktweg (`index.html`, Abschnitt Kontakt), Impressum und Datenschutz (Platzhalter).
- **API-Seite:** `assets/api/openapi.json` nur über das Sync-Skript des Hauptprojekts ändern (`Support/scripts/sync-website-api.py`, prüft vor dem Kopieren auf interne Pfade und Zugangsdaten), nie von Hand. Die Seite zeigt Version aus `downloads.json` und das Datum der Datei. Basis-URL und Sprache der Codebeispiele merkt sich der Browser (`localStorage`). `pages.yml` kopiert `assets/api/` automatisch mit.
- Keine Inhalte aus dem privaten Hauptrepo ungeprüft übernehmen.

## Veröffentlichung

Ordnerinhalt als Wurzel eines öffentlichen Repos pushen; Settings → Pages → Quelle „GitHub Actions“
(Workflow `.github/workflows/pages.yml`).

## Pakete pflegen

Die Seite `wissenspakete.html` liest `packages/index.json`. Diese Datei kommt aus dem Admin-Tool
(Release-Bundle, `Support/scripts/publish-packages.ps1`) und wird **nicht von Hand geändert**.
Neue Version = neuer Eintrag, ältere Versionen erscheinen unter „Weitere Versionen“;
`withdrawn: true` blendet einen Eintrag aus. Alle Texte werden per `textContent` ausgegeben.
