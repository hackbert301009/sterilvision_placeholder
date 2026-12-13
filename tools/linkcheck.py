#!/usr/bin/env python3
"""
SterilVision · Verweise prüfen (ohne Server)

Prüft in den angegebenen HTML-Dateien jeden relativen Verweis
(href, src, srcset, data-src, data-src-sm, data-poster, data-srcset,
imagesrcset, poster) gegen die Dateien im Projektordner, dazu Anker
(#id) auf Seiten des Projekts. Externe Adressen werden nicht abgerufen.

Aufruf:  python3 tools/linkcheck.py de/index.html en/*.html
Ohne Argumente: alle HTML-Seiten außer docs/ und mockup/.
Exit 1, wenn etwas fehlt.
"""
import glob
import html
import os
import re
import sys
from urllib.parse import urlsplit, unquote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ATTR = re.compile(r'\s(href|src|srcset|data-src|data-src-sm|data-poster|data-srcset|imagesrcset|poster)="([^"]*)"')
IDS = {}


def ids_of(path):
    if path not in IDS:
        try:
            txt = open(path, encoding='utf-8').read()
        except OSError:
            txt = ''
        IDS[path] = set(re.findall(r'\sid="([^"]+)"', txt))
    return IDS[path]


def urls(name, value):
    value = html.unescape(value)
    if name in ('srcset', 'data-srcset', 'imagesrcset'):
        # Kandidaten sind durch ", " getrennt; die URL ist das erste Wort
        return [c.strip().split()[0] for c in re.split(r',\s+', value) if c.strip()]
    return [value.strip()]


def check(page):
    problems = []
    base = os.path.dirname(os.path.join(ROOT, page))
    text = open(os.path.join(ROOT, page), encoding='utf-8').read()
    # Skripte und JSON-LD nicht als Markup lesen
    markup = re.sub(r'<script\b[^>]*>.*?</script>', '', text, flags=re.S)
    for name, value in ATTR.findall(markup):
        for u in urls(name, value):
            if not u or re.match(r'^(https?:|mailto:|tel:|data:|javascript:)', u):
                continue
            parts = urlsplit(u)
            if parts.scheme or parts.netloc:
                continue
            target = page if not parts.path else None
            if parts.path:
                p = os.path.normpath(os.path.join(base, unquote(parts.path)))
                if parts.path.endswith('/') or os.path.isdir(p):
                    p = os.path.join(p, 'index.html')
                if not os.path.exists(p):
                    problems.append(f'{page}: fehlt {u}')
                    continue
                target = os.path.relpath(p, ROOT)
            if parts.fragment and target and target.endswith('.html'):
                if parts.fragment not in ids_of(os.path.join(ROOT, target)):
                    problems.append(f'{page}: Anker fehlt {u}')
    return problems


def main():
    pages = sys.argv[1:] or [
        os.path.relpath(p, ROOT) for p in glob.glob(os.path.join(ROOT, '**', '*.html'), recursive=True)
        if not re.search(r'/(docs|mockup|vendor|node_modules)/', p)]
    allp = []
    for page in sorted(pages):
        allp += check(page)
    for p in allp:
        print(p)
    print(f'{len(pages)} Seiten geprüft, {len(allp)} Probleme')
    sys.exit(1 if allp else 0)


if __name__ == '__main__':
    main()
