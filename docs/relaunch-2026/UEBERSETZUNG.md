# Übersetzung der Website: Regeln für alle Sprachen

Stand: 12.12.2026. Gilt für Englisch (en), Französisch (fr), Spanisch (es) und Dänisch (da). Quelle ist immer die deutsche Seite. Die Übersetzung ist vollständig: jeder Abschnitt, jeder Satz, jede Bildunterschrift, jeder Alt-Text.

## 1. Dateien

| Seite | Deutsch (Quelle) | en | fr | es | da |
|---|---|---|---|---|---|
| Startseite | `de/index.html` | `en/index.html` | `fr/index.html` | `es/index.html` | `da/index.html` |
| Presse | `presse.html` | `en/press.html` | `fr/presse.html` | `es/prensa.html` | `da/presse.html` |
| Kontakt | `kontakt.html` | `en/contact.html` | `fr/contact.html` | `es/contacto.html` | `da/kontakt.html` |
| Impressum | `impressum.html` | `en/legal-notice.html` | `fr/mentions-legales.html` | `es/aviso-legal.html` | `da/juridisk-information.html` |
| Datenschutz | `datenschutz.html` | `en/privacy.html` | `fr/confidentialite.html` | `es/privacidad.html` | `da/privatlivspolitik.html` |

Die Zuordnung steht auch in `tools/sprachen.py` (`PAGES`).

## 2. Pfade

Alle übersetzten Seiten liegen eine Ebene tiefer, in `xx/`.

- Quelle `de/index.html` liegt schon in einem Unterordner: Pfade auf Dateien (`../assets/…`, `../vendor/…`, `../script.js`, `../styles.css`) bleiben gleich.
- Quellen `presse.html`, `kontakt.html`, `impressum.html`, `datenschutz.html` liegen im Hauptordner: vor jeden Dateipfad `../` setzen (`assets/…` wird `../assets/…`, `styles.css` wird `../styles.css`, `script.js` wird `../script.js`). Das gilt für `href`, `src`, `srcset`, `data-src`, `data-src-sm`, `data-poster`, `poster`, `imagesrcset`.
- Links auf Seiten derselben Sprache: über die Tabelle oben, relativ im Ordner. Beispiel Englisch: Startseite `./` (mit Anker `./#film`), Presse `press.html#ndr`, Kontakt `contact.html#termin`, Impressum `legal-notice.html`, Datenschutz `privacy.html#ndr-video`.
- Anker (`id`) bleiben in allen Sprachen gleich, sonst brechen Querverweise. Ids nie übersetzen.
- Externe Adressen (https://…) bleiben unverändert.
- Prüfen mit `python3 tools/linkcheck.py xx/datei.html`. Meldungen über noch fehlende Seiten anderer Sprachen sind in Ordnung, alles andere nicht.

## 3. Nicht verändern

- Die Blöcke zwischen `<!-- sv:alternates -->`, `<!-- sv:lang -->`, `<!-- sv:lang-mobile -->` und ihren Endmarkern unverändert übernehmen. `tools/sprachen.py` schreibt sie am Ende für alle Seiten neu (canonical, hreflang, Sprachumschalter). Nicht selbst ausführen.
- Markup-Struktur, Reihenfolge der Abschnitte, `id`, `class`, `data-*`-Attribute (außer Textwerten wie `data-title`), Inline-SVG, Skripte und ihre Reihenfolge, Formular-`action`, Feldnamen (`name="…"`), versteckte Felder.
- Namen von Personen, Orten, Firmen, Medien und Sendungen. E-Mail-Adressen, Telefonnummern, Anschriften, Registerangaben.
- Fotonachweise („Foto: Bundeswettbewerb KI / Ale Zea“) übersetzen nur im Wort „Foto/Bild“ (en „Photo“, fr „Photo“, es „Foto“, da „Foto“), Urheber bleiben.

## 4. Übersetzen

- `<html lang="xx">` setzen.
- `<title>`, `meta description`, `og:title`, `og:description`, `twitter:*`-Texte.
- `og:image` auf Startseite und Kontaktseite: das Vorschaubild der Sprache (`https://sterilvision.de/assets/og-xx.jpg`), nie das deutsche `og.jpg`. Presse behält `og-presse.jpg` (Foto ohne Text).
- Terminformular (Zoho): Parameter `l=` auf die Zielsprache setzen.
- Jeder sichtbare Text, `alt`, `aria-label`, `title`, `data-title`, `placeholder`, `<option>`, Bildunterschriften, Fußzeile, Mobilmenü (außer `sv:`-Block).
- JSON-LD: nur Textwerte (`description`, `name` von Beiträgen, wenn sinnvoll), `inLanguage` auf die Zielsprache, `url` und `@id` der Seite auf die neue Adresse (`https://sterilvision.de/en/press.html` usw.). Die `@id` der Organisation (`https://sterilvision.de/#organisation`) und der Website (`#website`) bleiben gleich.
- `<time datetime="…">` behält das Attribut, nur der sichtbare Text wird lokal formatiert.

## 5. Ton und Inhalt

- Nichts hinzufügen, nichts weglassen, nichts steigern. Keine Superlative, keine Erkennungsraten, keine Zahlen, die nicht in der Quelle stehen.
- Ton wie im Original: sachlich, ruhig, konkret. Für Fachleute aus der Sterilgutaufbereitung, Kliniken, Förderer und Presse.
- Keine Gedankenstriche (–, —) als Satzzeichen. Lieber Punkt, Komma oder Doppelpunkt.
- Geschütztes Leerzeichen nur als `&nbsp;` (die Schrift enthält U+202F nicht). Französisch: `&nbsp;` vor `: ; ? !` und innerhalb von `«&nbsp;…&nbsp;»`.
- Anführungszeichen: en “…”, fr «&nbsp;…&nbsp;», es “…”, da “…”.
- Datum: en „27 November 2026“, fr „27 novembre 2026“, es „27 de noviembre de 2026“, da „27. november 2026“.
- Hero der Startseite: Überschrift und Einleitung wörtlich aus `sprachen/i18n.js` übernehmen (`site.h1`, `site.lead`, `site.film`, `site.talk`), damit Sprachauswahl und Website gleich klingen.

## 6. Pflichtformulierungen (rechtlich, Art. 7 MDR, § 3 HWG, § 5 UWG)

- „Forschungsprototyp, kein Medizinprodukt“: en „research prototype, not a medical device“, fr „prototype de recherche, pas un dispositif médical“, es „prototipo de investigación, no es un producto sanitario“, da „forskningsprototype, ikke medicinsk udstyr“.
- „keine CE-Kennzeichnung, nicht klinisch validiert, wird nicht verkauft“ genau so übertragen.
- „Die Freigabe trifft immer eine Fachkraft/ein Mensch“: en „release decisions are always made by trained staff / a person“, fr „la libération reste toujours une décision humaine“, es „la liberación la decide siempre una persona“, da „et menneske godkender altid“.
- Gebrauchsmuster: en „utility model“, fr „modèle d’utilité“, es „modelo de utilidad“, da „brugsmodel“. Nie „patent“. Nummer DE 20 2026 001 663 unverändert, „nicht auf Neuheit geprüft“ übertragen.
- „Unterstützung durch Kliniken ist keine Validierung“ genau übertragen.

## 7. Glossar

| Deutsch | en | fr | es | da |
|---|---|---|---|---|
| AEMP (Aufbereitungseinheit für Medizinprodukte) | CSSD (central sterile services department) | stérilisation centrale | central de esterilización | sterilcentral |
| ZSVA (früherer Name der AEMP) | former German name „ZSVA“ | ancien nom allemand «&nbsp;ZSVA&nbsp;» | antiguo nombre alemán “ZSVA” | tidligere tysk navn “ZSVA” |
| Aufbereitung von Medizinprodukten | reprocessing of medical devices | retraitement des dispositifs médicaux | reprocesamiento de productos sanitarios | genbehandling af medicinsk udstyr |
| Sterilgutaufbereitung / Sterilgutversorgung | sterile processing | stérilisation | esterilización | sterilisation |
| Sichtprüfung | visual inspection | contrôle visuel | inspección visual | visuel kontrol |
| Prüfzelle | inspection cell | cellule de contrôle | célula de inspección | inspektionscelle |
| Siebkorb / Sieb | instrument tray | panier d’instruments | cesta de instrumental | instrumentkurv |
| Fachkraft (AEMP) | trained staff / sterile services technician | professionnel / agent de stérilisation | técnico de esterilización | sterilassistent / fagperson |
| Freigabe | release | libération | liberación | godkendelse (frigivelse) |
| Proteinreste | protein residues | résidus protéiques | restos de proteínas | proteinrester |
| Ringlicht | ring light | éclairage annulaire | luz anular | ringlys |
| Lupenleuchte | magnifier lamp | lampe loupe | lámpara de aumento | lupelampe |
| Bundeswettbewerb Künstliche Intelligenz (BWKI) | German national AI competition (Bundeswettbewerb Künstliche Intelligenz, BWKI) | concours fédéral allemand d’IA (Bundeswettbewerb Künstliche Intelligenz, BWKI) | concurso federal alemán de IA (Bundeswettbewerb Künstliche Intelligenz, BWKI) | den tyske nationale AI-konkurrence (Bundeswettbewerb Künstliche Intelligenz, BWKI) |
| Sonderpreis „No risk, no fun!“ | special award “No risk, no fun!” | prix spécial «&nbsp;No risk, no fun!&nbsp;» | premio especial “No risk, no fun!” | særpris “No risk, no fun!” |
| Existenzgründungspreis „Gründungswelle“ der FH Westküste | “Gründungswelle” start-up award of FH Westküste (West Coast University of Applied Sciences) | prix de création d’entreprise «&nbsp;Gründungswelle&nbsp;» de la FH Westküste | premio de emprendimiento “Gründungswelle” de la FH Westküste | iværksætterprisen “Gründungswelle” fra FH Westküste |
| Gebrauchsmuster | utility model | modèle d’utilité | modelo de utilidad | brugsmodel |
| Impressum | Legal notice | Mentions légales | Aviso legal | Juridisk information |
| Datenschutz(erklärung) | Privacy (policy) | Confidentialité (politique de confidentialité) | Privacidad (política de privacidad) | Privatlivspolitik |
| DSGVO | GDPR | RGPD | RGPD | GDPR (databeskyttelsesforordningen) |
| TDDDG | German Telecommunications Digital Services Data Protection Act (TDDDG) | loi allemande TDDDG | ley alemana TDDDG | den tyske lov TDDDG |

Eigennamen bleiben: SterilVision, Westküstenklinikum Heide (WKK), Universitätsklinikum Schleswig-Holstein (UKSH), FH Westküste, EyeSpec FAW Group, Hemmingstedt, Heide, Dithmarschen, Schleswig-Holstein, NDR, NDR 1 Welle Nord, Schleswig-Holstein Magazin, Mitteldeutscher Rundfunk (MDR), Sachsenspiegel, ARD Mediathek, Boyens Medien.

## 8. Deutsches Material

- Zitate aus deutschen Quellen (Presse, Klinikstimmen): übersetzen und einmal je Zitat kenntlich machen, en „(translated from German)“, fr „(traduit de l’allemand)“, es „(traducido del alemán)“, da „(oversat fra tysk)“.
- Filme, Fernsehbeiträge, Klinikstimmen und verlinkte Artikel sind auf Deutsch: beim Titel oder Link einen kurzen Hinweis, en „in German“, fr „en allemand“, es „en alemán“, da „på tysk“.
- Titel deutscher Artikel und Sendungen: im Original lassen, übersetzten Titel in Klammern dahinter.

## 9. Impressum und Datenschutz

- Direkt unter der Überschrift einfügen: `<p class="translation-note">` mit dem Satz „This is a courtesy translation. Only the German version is legally binding.“ (fr „Ceci est une traduction de courtoisie. Seule la version allemande fait foi.“, es „Esta es una traducción de cortesía. Solo la versión alemana es jurídicamente vinculante.“, da „Dette er en uofficiel oversættelse. Kun den tyske version er juridisk bindende.“) und einem Link auf die deutsche Seite (`../impressum.html` bzw. `../datenschutz.html`, mit `hreflang="de" lang="de"`, Linktext „Deutsche Fassung“).
- Gesetzesnamen und Paragrafen als deutsche Bezeichnung lassen, beim ersten Vorkommen kurz erklären (siehe Glossar). Inhalt, Rechtsgrundlagen, Fristen, Anschriften und Ansprechpartner genau übertragen.

## 10. Kontaktseite

- Formular: Beschriftungen, Platzhalter, Auswahlwerte, Hinweise, Einwilligungstext übersetzen. `name`, `action`, versteckte Felder bleiben. Ein Hinweis, dass Anfragen auf Deutsch oder Englisch beantwortet werden: en „We reply in German or English.“, fr „Nous répondons en allemand ou en anglais.“, es „Respondemos en alemán o en inglés.“, da „Vi svarer på tysk eller engelsk.“ (kurz, unter der Formularüberschrift).
- Das Zoho-Formular lädt über `l=xx` in der Zielsprache.
- Status- und Menütexte kommen aus `script.js` (Objekt `UI`) und richten sich nach `<html lang>`. Nichts daran ändern.
