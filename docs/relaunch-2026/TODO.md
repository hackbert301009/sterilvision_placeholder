# ToDos SterilVision Website

Stand: 09.12.2026, davor 15.11.2026 (helles Redesign zurückgenommen, Live-Design gilt; frühere Recherche zum Redesign: siehe [RECHERCHE-BRANCHE-AEMP-2026.md](RECHERCHE-BRANCHE-AEMP-2026.md)). Grundlage ist die Recherche in [RECHERCHE-DESIGN-2026.md](RECHERCHE-DESIGN-2026.md) (alle Quellen dort, die wichtigsten hier direkt verlinkt).

Leitlinie: weniger Dekoration, mehr Beleg, eine bewusste typografische Entscheidung. Ein einzelnes "KI-Muster" ist kein Problem, die Häufung ist es ([Auswertung von 1.590 Landingpages](https://adriankrebs.ch/blog/design-slop/), [Anthropic: Frontend Aesthetics](https://platform.claude.com/cookbook/coding-prompting-for-frontend-aesthetics), [Anthropic Blog](https://claude.com/blog/improving-frontend-design-through-skills)).

## Sprach-Launcher und Hero mit echten Medien 09.12.2026 (Branch `relaunch/sprach-launcher`)

Stand 12.12.2026: online. Sprachauswahl ist die Startseite (`index.html`, Dateien in `sprachen/`), die deutsche Website liegt unter `de/`. Englisch, Französisch, Spanisch und Dänisch führen vorerst zur Vorschau (nur Hero).

Erledigt
- [x] Launcher hell und schlicht: Überschrift „Die AEMP verdient den besten Blick.“, 5 Sprachen (Deutsch, English, Français, Español, Dansk), Auswahl merken (nur auf Wunsch, localStorage), Tasten 1 bis 5, Zurück-Taste, Übergang in die Vorschau
- [x] Launcher rechts echter Clip aus dem BWKI-Film (Greifer mit Klemme), darunter Teaser „Unser Team“ (Foto: Bundeswettbewerb KI / Ale Zea) und „Was die KI sieht“ (Heatmap)
- [x] Startseite: Hero-Clip vom Sichtprüfplatz im Westküstenklinikum Heide statt 3D-Partikelschere, Pause-Taste, eigene Datei `assets/js/hero-video.js`
- [x] Keine Schrift unter 16 px auf der ganzen Website
- [x] Alle neuen Bilder und Videos ohne EXIF, XMP und GPS
- [x] Frühere Launcher-Versionen gesichert: `mockup/sprachen/archiv-beutel/`, 3D-Prüfzelle in `assets/js/pruefzelle3d.js` (zurzeit nicht eingebunden)

- [x] Launcher neu im SterilVision-Design 12.12.2026: Navy `#08101a`, Hellblau `#8fb4f0`, Buttons mit 8px Radius wie auf der Startseite. Bühne randabfallend mit fünf echten Szenen (Greifen und Prüfen als Film aus der Prüfzelle, KI-Befund, Team mit Sonderpreis, NDR Schleswig-Holstein Magazin), Kapitel zum Springen, Anhalten (WCAG 2.2.2), langsames Heranfahren. Sprachen als Buttons statt Haarlinien-Liste. Entfernt: Sucher-Eckmarken, Live-Punkt, Teaser-Kacheln. Grundlage: Abgleich mit Getinge, SteelcoBelimed, Siemens Healthineers, Hesai, German Bionic (Szenen mit je einer Aussage, Sprachwahl als Textliste ohne Flaggen, Belege mit Datum)
- [ ] Launcher: Klemme-Clip (`sprachen/media/klemme-*`) wird nicht mehr genutzt, löschen oder ins Archiv

Offen: Entscheidungen
- [ ] Hero-Text der Startseite: neu „Die AEMP von morgen. Sicher aufbereitet.“ behalten oder zurück zu „Der zweite Blick für jedes Instrument“
- [ ] 3D-Prüfzelle (Roboter, Industriekamera, Multispektral-Ringlicht, HMI) wieder in den Launcher holen oder `assets/js/pruefzelle3d.js` löschen
- [ ] Mindestschrift 16 px auf der Live-Seite so lassen oder nur im Launcher
- [ ] HMI-Sprache im 3D-Modell: Englisch lassen oder Deutsch

Offen: Optimieren
- [ ] Hero-Clip der Startseite ist leicht unscharf, im Regal Sprühdosen und Tuch. Besseren Ausschnitt suchen oder Standbild nehmen (`~/Downloads/anlage_aktuell.jpg`, `~/Videos/wkk_heide/albert-anlage.jpg`)
- [ ] Launcher-Clip (Klemme) ist hochskaliert und weich. Schärfere Quelle suchen oder neu filmen
- [ ] Launcher: Wirkung „will mehr sehen“ weiter stärken, z. B. dritte Kachel oder ruhiger Hintergrund
- [ ] Meta-Description, og:description, JSON-LD und `llms.txt` an den allgemeineren Auftritt anpassen
- [ ] Bauteil auf dem Heatmap-Bild prüfen (BM066R, eher Nadelhalter als Pinzette), Alt-Text danach anpassen
- [ ] Übersetzungen (Französisch, Spanisch, Dänisch) von Muttersprachlern prüfen lassen

Offen: Livegang der Sprachversionen
- [x] Sprachauswahl als Startseite (`x-default`), deutsche Website nach `de/` verschoben, alle Verweise, Sitemap, `llms.txt` angepasst, Link „Language“ im Fuß der deutschen Seite (12.12.2026)
- [x] Alle fünf Seiten auf Englisch, Französisch, Spanisch und Dänisch (`en/`, `fr/`, `es/`, `da/`, 13.12.2026): 20 Übersetzer und 4 Prüfer nach `UEBERSETZUNG.md`, Sprachumschalter in jedem Kopf und Mobilmenü, hreflang und canonical über `tools/sprachen.py`, Sitemap mit allen 26 Adressen, Vorschauseite entfernt
- [ ] Wenn sich eine deutsche Seite ändert: dieselbe Änderung in `en/`, `fr/`, `es/`, `da/` nachziehen, danach `python3 tools/sprachen.py` und `python3 tools/linkcheck.py`
- [x] Terminformular (Zoho) lädt in jeder Sprache in der eigenen Sprache (`l=de`, `l=en`, `l=fr`, `l=es`, `l=da`, 13.12.2026)
- [x] Vorschaubild beim Teilen in jeder Sprache: `assets/og-en.jpg`, `og-fr.jpg`, `og-es.jpg`, `og-da.jpg` (Text aus `og:title` und `og:description` der Startseite), Startseiten und Kontaktseiten verweisen darauf (13.12.2026)
- [ ] Ändert sich `og:title` oder `og:description` einer Startseite, das Vorschaubild dieser Sprache neu erzeugen
- [x] Launcher indexierbar, `hreflang` für `de` und `x-default`, `sitemap.xml` mit `/` und `/de/`
- [x] Datenschutzerklärung: gespeicherte Sprachwahl (Abschnitt 5, `#sprachwahl`)
- [ ] Datenschutzerklärung: Klinik-Aufnahme nennen, Abschnitt zur Sprachwahl juristisch gegenlesen lassen
- [x] Sprachumschalter auf allen Seiten
- [ ] Mit Klinikum klären, ob der Clip vom Sichtprüfplatz öffentlich genutzt werden darf (laut Film „vom Haus freigegeben“), Bildnachweis festlegen
- [ ] Nicht mehr genutzte Dateien aufräumen: `assets/js/hero3d.js`, `three.js` in `vendor/` (falls 3D nicht zurückkommt), `mockup/sprachen/archiv-beutel/`
- [x] In `main` gemergt (PR #1, 12.12.2026)

## Rücknahme 15.11.2026: zurück zum Live-Design

- [x] Das helle Redesign wurde am 15.11.2026 auf Wunsch des Nutzers zurückgenommen. Startseite wieder exakt wie online (Stand `095c2dd`): dunkles Theme, GSAP-Reveals, SplitText-Headline, Lenis, Grain, Hintergrund-Icons, 3D-Partikelschere im Hero, Anlage-Videos als Kacheln
- [x] Startseite nur ergänzt: Menüpunkt Presse (Kopf, Mobilmenü, Footer) und Sonderpreis „No risk, no fun!“ auf der BWKI-Karte mit Link zur Presse-Seite
- [x] `presse.html` im dunklen Design mit Inhalt aus dem Redesign (BWKI-Sonderpreis, NDR, Mitteldeutscher Rundfunk (MDR), Boyens Medien, Vortrag, Gebrauchsmuster), Vollbildansicht über `assets/js/lightbox.js`
- [x] Datenschutzerklärung nennt wieder GSAP, ScrollTrigger, SplitText, Lenis und three.js (alles lokal) und den ARD-Abschnitt mit Verweis auf die Seite Presse
- Die Punkte unter „Redesign 15.11.2026“ und „Ganze Seite: KI-Look abbauen“ gelten damit nicht mehr für das Design, nur noch als Ideensammlung

## Helles Design 27.11.2026 (Branch `design/hell-klinik`)

- [x] Auf Wunsch des Nutzers: Inhalte hell (Klinik-Look), SterilVision-Hellblau `#8fb4f0` als Markenfarbe (`--brand`), Hero mit 3D-Partikelschere und Footer bleiben dunkel. Alle Effekte bleiben (3D, GSAP, SplitText, Lenis, Grain, Hintergrund-Icons, Anlage-Kacheln)
- [x] Umsetzung nur über Tokens: helle Werte in `:root`, dunkle Flächen setzen dieselben Tokens neu. Kopf auf der Startseite über dem Hero dunkel, beim Scrollen hell
- [x] Logo-Leiste: weiße Logos per `filter: brightness(0)` dunkel auf hellem Grund
- [ ] Nach Freigabe durch den Nutzer in `main` mergen

## Kieler Nachrichten 12.12.2026

- [ ] Neuer Artikel „Teen-Founder: KI beflügelt minderjährige Firmengründer“ (kn-online.de, Lokales Kiel) in `presse.html`, Startseite „In den Medien“, JSON-LD und `llms.txt` aufnehmen. Fehlt noch: Datum, Autor/in, Teaser, ob KN+, Zitate, Bildnachweis (Seite ließ sich nicht automatisch abrufen)

## NDR-Beiträge und Presse-Struktur 27.11.2026

- [x] `presse.html`: Beitrag im Schleswig-Holstein Magazin (NDR Fernsehen, 27.11.2026, 19:30 Uhr, 3:03 Min., abrufbar bis 27.11.2028) als Zwei-Klick-Video mit lokalem Standbild, Artikel von Marian Schäfer auf ndr.de mit Foto und Zitat von Manuela Eichert (Westküstenkliniken)
- [x] Filter nach Art des Auftritts (`data-kind`), Auswahl teilbar über `?art=…`, ohne JavaScript alles sichtbar
- [x] Startseite: NDR als Hauptkarte unter `#medien`, Gründungswelle als Listenkarte; NDR und NDR 1 Welle Nord in der Logo-Leiste
- [x] Datenschutz: Abschnitt `#ndr-video`; JSON-LD, `llms.txt`, `sitemap.xml` aktualisiert
- [ ] NDR um Logo-Freigabe bitten

## Navigation und Presse-Verknüpfung 15.11.2026

Konzept und Quellen: [PRESSE-VERKNUEPFUNG-2026.md](PRESSE-VERKNUEPFUNG-2026.md)

- [x] Kopfnavigation auf allen fünf Seiten nur noch Startseite und Presse, Button Kontakt, aktive Seite per `aria-current`. Mobil „Presse“ sichtbar im Kopf, Menü mit drei Einträgen
- [x] Footer: Spalte „Seiten“ (Startseite, Presse, Kontakt, Impressum, Datenschutz) und „Auf der Startseite“ (Finale, In den Medien, Film, Anlage, Klinik, Team)
- [x] Startseite: Sonderpreis-Pill im Hero, BWKI-Karte führt zu `presse.html#bwki`, neuer Abschnitt „In den Medien“ mit Teaser-Karten. Stations-Chip „Sonderpreis und Presse“ entfällt
- [x] `kontakt.html`: Eintrag „Presse“ in der Direktliste
- [x] `presse.html`: Übersichtsliste und kleine Quellenzeilen entfernt, Datum und Medium stehen im ersten Satz als `<time>`. Fotocredits bleiben
- [ ] Offen: Soll der Stations-Chip „Sonderpreis und Presse“ wirklich wegfallen? Empfehlung: ja
- [ ] Boyens Medien um Erlaubnis für das Logo im Marquee (`assets/logos/boyens.webp`) bitten
- [ ] Wer spricht im NDR-Zitat? Erst prüfen, dann ggf. `<cite>` ergänzen
- [ ] Startseite bei 320 px: Klinik-Abschnitt (`.voice-stage`, `.voices`) ist 26 px zu breit, schon vor dieser Änderung so

## Erledigt (Branch `redesign/hero-ohne-ki-look`)

- [x] 3D-Partikelschere (three.js) aus dem Hero entfernt, echtes Video der Prüfzelle als Hauptbild
- [x] Asymmetrisches Layout: Text links (5/12), Video rechts (7/12), Bildunterschrift wie in einer Zeitschrift
- [x] Leuchteffekte und Verläufe im Hero entfernt, H1 ruhiger (Medium statt Bold), keine Wort-für-Wort-Animation (SplitText entfernt)
- [x] Lead-Text konkret: Roboter, Siebkorb, Kamera, Blut, Proteinreste, Schäden
- [x] Belegzeile unter dem Hero (Finale BWKI, Gründungswelle, Klinikstimmen)
- [x] Lenis Smooth Scroll auf allen Seiten entfernt, natives Scrollen, weiches Ankerscrollen nur ohne reduzierte Bewegung ([Lenis und Barrierefreiheit](https://frontendchecklist.io/rules/accessibility/scrolljacking))
- [x] Pause-Button am Hero-Video ([WCAG 2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)), Video pausiert außerhalb des Sichtbereichs, bei reduzierter Bewegung und im Datensparmodus nur Standbild
- [x] Poster des Videos mit `fetchpriority="high"` vorgeladen ([Fetch Priority](https://web.dev/articles/fetch-priority), [Video und LCP](https://www.debugbear.com/blog/optimize-video-lcp))

## Redesign 15.11.2026 (erledigt)

- [x] Helles Design nach Branchenstandard (Aesculap, Getinge, MMM, SteelcoBelimed), ein Akzent, ein Radius, keine Deko-Ebenen, keine Reveal-Animationen, GSAP und Lenis entfernt
- [x] Navigation: Sichtprüfung, Prüfzelle, Praxis, Team, Presse und Button Kontakt, auf allen Seiten gleich
- [x] 3D-Modell zurück im Hero, als Edelstahl-Schere statt Partikeln, drehbar, Foto als Rückfall
- [x] Instrumentenkreislauf mit „Prüfung und Verpackung“, Ablauf Greifen, Prüfen, Entscheiden mit echten Videos
- [x] Stimmen aus der Praxis nebeneinander statt Tabs, Hinweis „Unterstützung ist keine Validierung“
- [x] Projektstand mit Status (kein Medizinprodukt), Gebrauchsmuster, Wettbewerben
- [x] Presse: Vollbildansicht, NDR-Bildschirmfoto, Boyens Medien, Vortrag Juli 2026, Gebrauchsmuster-Urkunde, Foto „Das Team auf der Bühne“ entfernt, Einleitungssatz entfernt
- [ ] Formulierungen von einer AEMP-Fachkraft gegenlesen lassen
- [ ] Datum Boyens prüfen: online 05.09.2026, Vorschau des Teams zeigt 04.09.2026
- [ ] Eigenes Foto der Schere aus der Prüfzelle als 3D-Rückfallbild oder echtes Modell (GLB) statt gezeichneter Form
- [x] Alte Schriftdateien (Inter, Inter Display, JetBrains Mono) gelöscht (15.11.2026)
- [ ] Ungenutzt: `assets/logos/boyens.webp`, `bwki.webp`, `jugend-forscht.webp`, `fh-westkueste.webp`, `wkk.webp`, `eyespec.webp`

## Neue Inhalte (warten auf Material)

- [x] **Eigene Seite `presse.html`** (15.11.2026): alle Medienauftritte dort, Startseite nur mit Hinweis in der Belegzeile. Menüpunkt "Presse" auf allen Seiten verweist auf die neue Seite, Übersicht oben als Zeitleiste (Datum, Ereignis, Quelle)
- [x] **BWKI-Finale Tübingen, Sonderpreis "No risk, no fun!"** für besondere Leistungen im Projekt, 750 Euro Preisgeld. Fünf Fotos von Ale Zea als WebP, Credit Pflicht: "Foto: Bundeswettbewerb KI / Ale Zea". Chip auf der Finale-Karte der Startseite
- [x] **NDR**: NDR 1 Welle Nord, Nachrichten für Schleswig-Holstein, 13.11.2026, Artikel "Dithmarscher Finalist im KI-Bundeswettbewerb" auf ndr.de, nur als Link (kein Einbetten)
- [ ] Link auf offizielle BWKI-Mitteilung zum Sonderpreis ergänzen, sobald veröffentlicht
- [x] **Interview Mitteldeutscher Rundfunk**: Abschnitt "Im Fernsehen" (#presse) mit Sender, Sendung (Sachsenspiegel), Datum (12.11.2026), Beitragstitel und Link zur [ARD Mediathek](https://www.ardmediathek.de/video/Y3JpZDovL21kci5kZS9iZWl0cmFnL2Ntcy8yZDJiZmMzZi1hMzNkLTQ1N2ItYjhjYy02Nzc3ZGFhY2JjNzQ). Video wird erst nach Klick geladen (Zwei-Klick-Lösung), Datenschutzerklärung um Abschnitt "Fernsehbeitrag aus der ARD Mediathek" ergänzt. Eintrag in der Belegzeile im Hero und Menüpunkt "Presse".
- [ ] Beitrag in der Mediathek verfügbar bis 12.11.2027. Vorher Link prüfen, danach Abschnitt auf reinen Text mit Quellenangabe umstellen.
- [ ] Datenschutz-Abschnitt zur ARD Mediathek einmal juristisch gegenlesen lassen.
- [x] Kleine Zeitleiste (Datum, Ereignis, Quelle) statt Logoleiste, umgesetzt auf `presse.html` (am 15.11.2026 auf Wunsch wieder entfernt, Daten stehen jetzt im Fließtext und auf der Startseite unter „In den Medien“) ([Evidence auf Webseiten](https://www.orbitmedia.com/blog/evidence-webpages/), [Social Proof](https://www.orbitmedia.com/blog/social-proof-web-design/))

## Hero, nächste Schritte

- [x] **Hero-Feinschliff und neue Schrift** (15.11.2026): Archivo Variable für die ganze Website, Hero mit zweizeiliger Headline, Filmknopf und Faktenzeile, Details in [HERO-FEINSCHLIFF-2026.md](HERO-FEINSCHLIFF-2026.md)
- [ ] Hero: Headline "für jedes Instrument" bewusst bestätigen, E-Mail-Adresse unter sterilvision.de einrichten, Meta-Beschreibung an den neuen Ton anpassen
- [x] **Headline-Schrift bewusst wählen** (erledigt 15.11.2026 mit Archivo, früherer Stand: Inter nur noch für Fließtext). Kandidaten mit technischer oder redaktioneller Anmutung, selbst gehostet als WOFF2. Keine Zweitdefaults wie Space Grotesk, Geist, Instrument Serif ([Slop-Muster](https://www.925studios.co/blog/ai-slop-design-tells), [Font Best Practices](https://web.dev/articles/font-best-practices))
- [ ] Video als WebM (AV1/VP9) vor MP4 ausliefern, Tonspur entfernen (`ffmpeg -an`), Poster als AVIF/WebP ([Video-Performance](https://web.dev/learn/performance/video-performance))
- [ ] Ein Satz zum Stand: Schülerforschungsprojekt, Prototyp, kein zugelassenes Medizinprodukt ([Vertrauen in regulierten Branchen](https://www.kunocreative.com/blog/building-trust-regulated-industry-web-design-best-practices-medical-devices))
- [ ] Optional: echtes Kamerabild mit Befundmarkierung ("Proteinrest erkannt") als zweites Motiv, nur mit echten Daten
- [ ] Header-Button "Kontakt" an eckige Buttons im Hero angleichen (aktuell noch Pill)

## Ganze Seite: KI-Look abbauen

- [ ] Dekorative Ebenen entfernen oder stark reduzieren: `.grain`, `.bg-dots`, schwebende Instrument-SVGs, Logo-Wasserzeichen
- [ ] Gradient-Text `.grad` in "SterilVision in 30 Sekunden" entfernen
- [ ] Finale-Karten (zwei identische Karten mit Chips und Maus-Licht) aufbrechen: eine Hauptaussage groß, die zweite anders gesetzt
- [ ] Reveal-Animation nicht auf jeder Sektion, höchstens eine bewusste Sequenz
- [ ] Mono-Versalien-Labels nur dort, wo echte Messwerte stehen
- [ ] Logo-Marquee durch ruhige Partnerzeile mit Beschreibung der Zusammenarbeit ersetzen ("Feedback aus der ZSVA des WKK Heide" statt "Partner"). Kliniklogos nur mit Freigabe
- [ ] Palette aus dem Kontext ableiten (Edelstahl, Sterilverpackungs-Blau, Indikatorfarben), ein Akzent, kein Verlauf
- [ ] Anlage-Abschnitt: nutzt dasselbe Video wie der Hero, Motiv dort tauschen oder Abschnitt umbauen
- [ ] Ungenutzte Dateien löschen: `assets/js/hero3d.js`, `vendor/three.*.js`, `vendor/SplitText.min.js`, `vendor/lenis.min.js`, Hero-Fallback- und Reticle-CSS. Datenschutzerklärung (nennt Lenis und three.js) und README anpassen
- [ ] Optional: Slop-Scanner als Diskussionsgrundlage ([avoid-ai-design](https://github.com/funboy322/avoid-ai-design))

## Moderne Webtechnik (Status laut [webstatus.dev](https://webstatus.dev/), 14.11.2026)

- [ ] Cross-document View Transitions `@view-transition { navigation: auto; }` auf allen Seiten, Firefox lädt normal ([Chrome Docs](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document), [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@view-transition))
- [ ] ScrollTrigger für einfache Effekte durch CSS `animation-timeline: view()` ersetzen, in `@supports`. Seit 27.10.2026 in allen Browsern ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations), [web.dev 10/2026](https://web.dev/blog/web-platform-10-2026)). Danach GSAP evtl. ganz entfernen
- [ ] `text-wrap: pretty` für Fließtext, `hyphens: auto` für deutsche Komposita testen ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/text-wrap))
- [ ] Farben in `oklch()`, Abstufungen mit `color-mix()` ([MDN oklch](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch), [MDN color-mix](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix))
- [ ] Mobilmenü mit Popover API und `@starting-style` ([Popover](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API), [@starting-style](https://developer.mozilla.org/en-US/docs/Web/CSS/@starting-style))
- [ ] Speculation Rules für interne Seiten, `eagerness: moderate` ([Prerender](https://developer.chrome.com/docs/web-platform/prerender-pages), [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API))
- [ ] `content-visibility: auto` für Abschnitte unter dem Hero, CLS prüfen ([web.dev](https://web.dev/articles/content-visibility))
- [ ] Kontaktformular: `field-sizing: content` für das Textfeld ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/field-sizing))
- [ ] CSS Nesting und Container Queries beim Aufräumen von `styles.css` ([Nesting](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_nesting), [Container Queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries))

## Performance und Barrierefreiheit

- [ ] Felddaten messen statt nur Lighthouse: LCP bis 2,5 s, INP bis 200 ms, CLS bis 0,1 ([Web Vitals](https://web.dev/articles/vitals), [INP](https://web.dev/articles/inp), [LCP optimieren](https://web.dev/articles/optimize-lcp))
- [ ] WCAG 2.2 prüfen: Fokus nicht vom Sticky Header verdeckt (2.4.11), Klickziele mindestens 24x24 px (2.5.8), Kontrast der grauen Texte mindestens 4,5:1 ([Neu in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/), [Target Size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html))
- [ ] Untertitel für Film und Klinikstimmen
- [ ] Nur sichtbare Schriftschnitte vorladen, Fallback mit `size-adjust` gegen Layout-Sprünge
- [ ] BFSG: reine Infoseite fällt sehr wahrscheinlich nicht darunter, WCAG 2.2 AA trotzdem als Ziel (keine Rechtsberatung) ([e-recht24](https://www.e-recht24.de/ecommerce/13236-barrierefreiheitsstaerkungsgesetz.html), [IHK München](https://www.ihk-muenchen.de/de/Service/Recht-und-Steuern/Werbung-Fairer-Wettbewerb/barrierefreiheitsstaerkungsgesetz/))

## Positionierung

- [ ] Namensähnlichkeit beachten: Yale New Haven Health hat ein Projekt "SterileVision" (Award 2026), Wettbewerber Censis "Final Check" und Scalpel AI. Abgrenzung über Ort, Team und konkrete Anlage ([YNHHS](https://www.ynhhs.org/about/innovation-initiatives/health-innovation/2026-Award-Winners/SterileVision), [Censis](https://www.marketscale.com/industries/healthcare/ai-in-sterile-processing-whats-next-censis-assembly-copilot-final-check), [Scalpel AI](https://siliconcanals.com/medtech-startup-scalpel-ai-secures-e4-5m/))
- [ ] Referenzen für Bildsprache: [Hesai](https://www.hesaitech.com/), [German Bionic](https://www.germanbionic.com/), [Butterfly](https://www.butterflynetwork.com/), [PathAI](https://www.pathai.com/), [Viz.ai](https://www.viz.ai/)
