# sterilvision.de

Öffentliche Website von **SterilVision**: KI-Sichtprüfung für sterile Instrumente.
Statisch (HTML, CSS, JS), kein Build-Schritt, gehostet über GitHub Pages.

## Aufbau

| Datei / Ordner | Inhalt |
|---|---|
| `index.html` | Sprachauswahl als Einstieg (Navy, SterilVision-Hellblau): links Titel und fünf Sprachen als Buttons, rechts eine Bühne mit fünf echten Szenen (Greifen und Prüfen als Film aus der Prüfzelle, KI-Befund, Team, NDR Schleswig-Holstein Magazin) mit Kapiteln und Pause. Jede Sprache führt zu ihrem Ordner (`de/`, `en/`, `fr/`, `es/`, `da/`). Wahl merken nur auf Wunsch (`localStorage`, `sv-lang`) |
| `de/index.html` | Deutsche Startseite (Live-Design): Hero mit echter Aufnahme vom Sichtprüfplatz der AEMP im Westküstenklinikum Heide (Standbild sofort, Video blendet sich ein), Headline, Filmknopf und Faktenzeile (Stand, Team, Schutzrecht), Finale (BWKI-Karte verlinkt auf `presse.html#bwki`), BWKI-Film, Anlage-Videos als Kacheln, Klinikstimmen (WKK, UKSH), Team, Abschnitt „In den Medien“ (`#medien`, Teaser-Karten mit Datum und Link auf den jeweiligen Bericht), Wegbegleiter |
| `presse.html` | Presse im dunklen Design, neuester Auftritt zuerst: NDR Fernsehen (Schleswig-Holstein Magazin, Zwei-Klick-Video mit eigenem Standbild), Artikel auf ndr.de, Existenzgründungspreis „Gründungswelle“ 2026, BWKI-Sonderpreis mit Fotos, NDR 1 Welle Nord und ndr.de, Mitteldeutscher Rundfunk (MDR) mit Zwei-Klick-Video, Boyens Medien, Vortrag Juli 2026, Gebrauchsmuster, Kontakt-Aufruf. Filter oben nach Art (Fernsehen, Online, Radio, Zeitung, Auszeichnungen, Projekt), siehe „Neuen Auftritt eintragen“ |
| `llms.txt` | Kurzfakten für KI-Suchmaschinen. Bei inhaltlichen Änderungen zusammen mit dem Abschnitt „Über das Projekt“ und den strukturierten Daten (JSON-LD in `de/index.html`, `presse.html`) pflegen |
| `kontakt.html` | Kontaktformular (Formspree) mit Einwilligung, Terminformular von Zoho Calendar (`#termin`) als Zwei-Klick-Einbindung über `[data-ext-embed]` |
| `impressum.html`, `datenschutz.html` | Rechtliches |
| `styles.css` | Corporate Design: hell (kühles Klinik-Weiß, Markenfarbe SterilVision-Hellblau `#8fb4f0` als `--brand`), Hero, Footer, Lightbox und Video-Standbilder dunkel. Alle Farben, Schriften und Abstände als Tokens in `:root`, die dunklen Flächen setzen dieselben Tokens neu (Selektorliste direkt unter `:root`, für weitere dunkle Abschnitte Klasse `theme-dark`). Keine festen Farben in neuen Regeln, nur Tokens. Regeln für die Presse-Seite und die Lightbox am Ende der Datei |
| `script.js` | Smooth Scroll (Lenis), Animationen (GSAP, Reveals), Videos, Stimmen-Umschalter, Zwei-Klick-Video, Menü, Formular. Social-Links oben im Array `SOCIALS` |
| `assets/js/pruefzelle3d.js` | 3D-Prüfzelle (three.js): gelber Sechsachsroboter, Industriekamera mit multispektralem Ringlicht, HMI. Derzeit nirgends eingebunden (Startseite und Sprachauswahl zeigen echte Aufnahmen), `createStage(host, opts)` |
| `assets/js/hero-video.js` | Hero-Video der Startseite und der Vorschau: lädt nach dem Laden der Seite `assets/video/hero-aemp.mp4` (1280 × 720) oder auf schmalen Schirmen `hero-aemp-640.mp4` und blendet es über das Standbild, sobald es läuft. Pausiert außerhalb des Heros, in verdeckten Tabs und über den Knopf `#hero-motion` (WCAG 2.2.2). Bei reduzierter Bewegung (auch zur Laufzeit) oder Datensparmodus bleibt das Standbild. `assets/js/hero3d.js` (alte Partikelschere) ist nicht mehr eingebunden |
| `assets/img/hero/` | Standbilder für den Hero: `hero-aemp-poster.webp` (1280 × 720) und `hero-aemp-poster-640.webp`, erstes Bild des Videos, vorgeladen mit `fetchpriority="high"`. Aufnahme: Sichtprüfplatz der AEMP im Westküstenklinikum Heide (eigene Aufnahme, vom Haus freigegeben), ohne Metadaten |
| `assets/js/reveal.js` | Einblendungen beim Scrollen. Ohne `defer` am Ende von `<body>`, damit Inhalte nicht auf GSAP und `script.js` warten |
| `assets/js/lightbox.js` | Vollbildansicht für `figure[data-zoom]` mit `<dialog>`, Pfeiltasten innerhalb von `[data-gallery]` |
| `assets/brand/` | Logo als Vektor: `sv-mark.svg`, `sv-wordmark.svg`, `sv-logo.svg` (Farbe über CSS) |
| `assets/fonts/` | Archivo Variable (selbst gehostet, SIL OFL 1.1, Lizenz in `OFL-Archivo.txt`). Eingebunden ist `Archivo-Variable-web.woff2`: Latein, Gewicht 400 bis 700, Breite 100 bis 112 % (47 KB statt 88 KB). Erzeugt aus `Archivo-Variable.woff2` mit `pyftsubset` und `fonttools varLib.instancer wght=400:700 wdth=100:112`. Wer andere Gewichte oder Breiten braucht, muss die Datei neu erzeugen |
| `assets/img/`, `assets/img/presse/`, `assets/logos/`, `assets/video/` | Bilder (WebP), Pressefotos, Logos für die Leiste (weiß auf transparent, 160 px hoch, auch NDR und NDR 1 Welle Nord), Videos (H.264, faststart, mit eingebranntem SterilVision-Wasserzeichen) |
| `vendor/` | GSAP 3.15.1 (ScrollTrigger, SplitText), Lenis 1.3.27, three.js 0.187.0 |
| `sprachen/` | Dateien der Sprachauswahl: `launcher.css`, `launcher.js`, Texte in `i18n.js`, Medien in `media/`. Frühere Fassung in `mockup/sprachen/archiv-beutel/` |
| `en/`, `fr/`, `es/`, `da/` | Übersetzungen aller fünf Seiten (Startseite, Presse, Kontakt, Impressum, Datenschutz). Regeln und Glossar: `docs/relaunch-2026/UEBERSETZUNG.md`. Bei Impressum und Datenschutz gilt die deutsche Fassung |
| `tools/sprachen.py` | Schreibt canonical, hreflang und Sprachumschalter in alle Seiten aller Sprachen (Zuordnung der Seiten in `PAGES`). Nach jeder neuen oder umbenannten Seite ausführen, `--check` prüft nur |
| `tools/linkcheck.py` | Prüft alle relativen Verweise und Anker ohne Server |
| `docs/relaunch-2026/` | Planung, Recherchen, ToDos |

## Neuen Auftritt eintragen
1. In `presse.html` einen neuen Abschnitt `<section class="section media-item" id="…" data-kind="…">` ganz oben über dem bisher neuesten einfügen. `data-kind` enthält eine oder mehrere Arten: `fernsehen`, `online`, `radio`, `zeitung`, `auszeichnung`, `projekt`. Der Filter zeigt nur Arten, die es gibt.
2. Überschrift ist der Originaltitel in „…“, im ersten Satz Medium und Datum als `<time>`, ein Link zur Quelle.
3. Bilder als WebP in `assets/img/presse/` (`name.webp` groß, `name-800.webp` klein), immer mit `width`, `height`, `alt` und Credit (`<span class="credit">`). Fremde Bilder mit Quelle laut Anbieter, z. B. „Foto: NDR, Marian Schäfer“. Fotocredit BWKI immer „Foto: Bundeswettbewerb KI / Ale Zea“.
4. Videos anderer Anbieter nur als Zwei-Klick-Einbindung (`data-ext-video`) und mit Abschnitt in `datenschutz.html`.
5. Strukturierte Daten (JSON-LD oben in `presse.html`) ergänzen, auf der Startseite unter `#medien` eine Karte setzen, `llms.txt` und `sitemap.xml` (`lastmod`) anpassen.

## Navigation
Kopf auf allen Seiten gleich: Startseite, Presse und Button Kontakt, aktive Seite mit `aria-current="page"`. Mobil bleibt „Presse“ im Kopf sichtbar, dazu das Menü mit drei Einträgen. Abschnittslinks der Startseite stehen nur im Footer („Auf der Startseite“). Hintergrund: [docs/relaunch-2026/PRESSE-VERKNUEPFUNG-2026.md](docs/relaunch-2026/PRESSE-VERKNUEPFUNG-2026.md)

## Datenschutz by Design
Keine Cookies, kein Tracking, keine externen Requests beim Seitenaufruf.
Schriften, Bibliotheken und Videos liegen alle im Repository. Bitte keine CDN-Links,
Google Fonts oder YouTube-Embeds ergänzen, ohne die Datenschutzerklärung anzupassen.

## Schreibregeln
Wenig Text. Keine Gedankenstriche (– oder —) als Satzzeichen, stattdessen Punkt, Komma oder „·“.

## Lokal ansehen
```bash
python -m http.server 8000
```
Dann http://localhost:8000 öffnen.

## Deployment (GitHub Pages)
Settings, Pages, Source: Deploy from a branch, Branch `main`, Ordner `/ (root)`.
`CNAME` enthält `sterilvision.de`.
