#!/usr/bin/env python3
"""
SterilVision · Sprachversionen verknüpfen

Schreibt in jede Seite aller Sprachen dieselben drei Blöcke neu:
  <!-- sv:alternates -->   canonical, hreflang aller Sprachen, x-default (im <head>)
  <!-- sv:lang -->         Sprachumschalter im Kopf (Popover API, ohne JavaScript)
  <!-- sv:lang-mobile -->  Sprachlinks im Mobilmenü
Außerdem og:url (= canonical) und og:locale.

Aufruf im Projektordner:  python3 tools/sprachen.py
Mit --check wird nur geprüft und nichts geschrieben (Exit 1 bei Abweichung).
Die Zuordnung der Seiten steht nur hier. Neue Seite: Zeile in PAGES ergänzen.
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://sterilvision.de/'

LANGS = [
    # code, Name, og:locale, Titel im Umschalter, "Alle Sprachen", aria-Präfix
    ('de', 'Deutsch', 'de_DE', 'Sprache', 'Alle Sprachen', 'Sprache'),
    ('en', 'English', 'en_GB', 'Language', 'All languages', 'Language'),
    ('fr', 'Français', 'fr_FR', 'Langue', 'Toutes les langues', 'Langue'),
    ('es', 'Español', 'es_ES', 'Idioma', 'Todos los idiomas', 'Idioma'),
    ('da', 'Dansk', 'da_DK', 'Sprog', 'Alle sprog', 'Sprog'),
]
CODES = [l[0] for l in LANGS]
BY = {l[0]: l for l in LANGS}

# Seite -> Sprache -> Pfad ab Projektordner. "x/" heißt x/index.html.
PAGES = {
    'home':    {'de': 'de/', 'en': 'en/', 'fr': 'fr/', 'es': 'es/', 'da': 'da/'},
    'press':   {'de': 'presse.html', 'en': 'en/press.html', 'fr': 'fr/presse.html', 'es': 'es/prensa.html', 'da': 'da/presse.html'},
    'contact': {'de': 'kontakt.html', 'en': 'en/contact.html', 'fr': 'fr/contact.html', 'es': 'es/contacto.html', 'da': 'da/kontakt.html'},
    'legal':   {'de': 'impressum.html', 'en': 'en/legal-notice.html', 'fr': 'fr/mentions-legales.html', 'es': 'es/aviso-legal.html', 'da': 'da/juridisk-information.html'},
    'privacy': {'de': 'datenschutz.html', 'en': 'en/privacy.html', 'fr': 'fr/confidentialite.html', 'es': 'es/privacidad.html', 'da': 'da/privatlivspolitik.html'},
}

GLOBE = ('<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" stroke-width="1.3"/>'
         '<path d="M2.75 10h14.5M10 2.75c2 2 3 4.4 3 7.25s-1 5.25-3 7.25M10 2.75c-2 2-3 4.4-3 7.25s1 5.25 3 7.25" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>')
TICK = ('<svg class="tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" '
        'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>')


def file_of(path):
    return os.path.join(ROOT, path + 'index.html' if path.endswith('/') else path)


def rel(from_path, to_path):
    """Relativer Link von einer Seite zur anderen ("de/" bleibt Ordnerlink)."""
    from_dir = os.path.dirname(file_of(from_path))
    target = os.path.join(ROOT, to_path)
    r = os.path.relpath(target, from_dir).replace(os.sep, '/')
    if to_path.endswith('/'):
        r = (r + '/') if r != '.' else './'
        r = r.replace('//', '/')
    return r


def url(path):
    return SITE + path


def alternates(page, code):
    links = [f'  <link rel="canonical" href="{url(PAGES[page][code])}" />']
    for c in CODES:
        links.append(f'  <link rel="alternate" hreflang="{c}" href="{url(PAGES[page][c])}" />')
    xd = '' if page == 'home' else PAGES[page]['en']
    links.append(f'  <link rel="alternate" hreflang="x-default" href="{url(xd)}" />')
    return '  <!-- sv:alternates -->\n' + '\n'.join(links) + '\n  <!-- /sv:alternates -->'


def switcher(page, code):
    here = PAGES[page][code]
    _, name, _, title, all_label, aria = BY[code]
    colon = '&nbsp;:' if code == 'fr' else ':'  # Französisch: geschütztes Leerzeichen vor dem Doppelpunkt
    items = []
    for c in CODES:
        cur = ' aria-current="true"' if c == code else ''
        items.append(
            f'            <li><a href="{rel(here, PAGES[page][c])}" hreflang="{c}" lang="{c}"{cur}>'
            f'<span class="code" aria-hidden="true">{c.upper()}</span><span>{BY[c][1]}</span>{TICK}</a></li>')
    return (
        '        <!-- sv:lang -->\n'
        f'        <button class="lang-btn" type="button" popovertarget="lang-pop" aria-label="{aria}{colon} {name}">{GLOBE}'
        f'<span class="lang-btn-code" aria-hidden="true">{code.upper()}</span></button>\n'
        '        <div class="lang-pop" id="lang-pop" popover>\n'
        f'          <p class="lang-pop-title" id="lang-pop-title">{title}</p>\n'
        '          <ul class="lang-pop-list" role="list" aria-labelledby="lang-pop-title">\n'
        + '\n'.join(items) + '\n'
        '          </ul>\n'
        f'          <a class="lang-pop-all" href="{rel(here, './')}?wahl">{all_label}</a>\n'
        '        </div>\n'
        '        <!-- /sv:lang -->')


def mobile(page, code):
    here = PAGES[page][code]
    items = []
    for c in CODES:
        cur = ' aria-current="true"' if c == code else ''
        items.append(f'<a href="{rel(here, PAGES[page][c])}" hreflang="{c}" lang="{c}"{cur}>{BY[c][1]}</a>')
    return ('    <!-- sv:lang-mobile -->\n'
            f'    <div class="lang-list" role="group" aria-label="{BY[code][3]}">' + ' '.join(items) + '</div>\n'
            '    <!-- /sv:lang-mobile -->')


def put(html, name, block, insert):
    """Block zwischen Markern ersetzen oder mit insert(html, block) erstmals einsetzen."""
    pat = re.compile(r'[ \t]*<!-- ' + name + r' -->.*?<!-- /' + name + r' -->', re.S)
    if pat.search(html):
        return pat.sub(lambda m: block, html, count=1)
    return insert(html, block)


def ins_head(html, block):
    html = re.sub(r'[ \t]*<link rel="canonical"[^>]*>\n', '', html)
    m = re.search(r'<meta name="viewport"[^>]*>\n', html)
    if not m:
        raise ValueError('kein <meta name="viewport">')
    return html[:m.end()] + block + '\n' + html[m.end():]


def ins_switch(html, block):
    m = re.search(r'([ \t]*)<a class="btn btn-primary btn-sm"', html)
    if not m:
        raise ValueError('kein Kontakt-Button im Kopf')
    return html[:m.start()] + block + '\n' + html[m.start():]


def ins_mobile(html, block):
    m = re.search(r'<nav class="mobile-menu"[^>]*>.*?(\n[ \t]*</nav>)', html, re.S)
    if not m:
        raise ValueError('kein Mobilmenü')
    return html[:m.start(1)] + '\n' + block + html[m.start(1):]


def build(page, code):
    path = file_of(PAGES[page][code])
    html = open(path, encoding='utf-8').read()
    out = put(html, 'sv:alternates', alternates(page, code), ins_head)
    out = put(out, 'sv:lang', switcher(page, code), ins_switch)
    out = put(out, 'sv:lang-mobile', mobile(page, code), ins_mobile)
    out = re.sub(r'(<meta property="og:url" content=")[^"]*(")', r'\g<1>' + url(PAGES[page][code]) + r'\2', out)
    out = re.sub(r'(<meta property="og:locale" content=")[^"]*(")', r'\g<1>' + BY[code][2] + r'\2', out)
    out = re.sub(r'<html lang="[a-z]{2}"', f'<html lang="{code}"', out, count=1)
    return path, html, out


def main():
    check = '--check' in sys.argv
    only = [a for a in sys.argv[1:] if not a.startswith('--')]
    changed, missing, errors = [], [], []
    for page, langs in PAGES.items():
        for code in CODES:
            if only and code not in only:
                continue
            path = file_of(langs[code])
            if not os.path.exists(path):
                missing.append(langs[code])
                continue
            try:
                path, old, new = build(page, code)
            except ValueError as e:
                errors.append(f'{langs[code]}: {e}')
                continue
            if old != new:
                changed.append(langs[code])
                if not check:
                    open(path, 'w', encoding='utf-8').write(new)
    for m in missing:
        print('fehlt:', m)
    for e in errors:
        print('FEHLER:', e)
    print(('abweichend: ' if check else 'geschrieben: ') + (', '.join(changed) or 'nichts'))
    sys.exit(1 if errors or (check and changed) else 0)


if __name__ == '__main__':
    main()
