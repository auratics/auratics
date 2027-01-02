#!/usr/bin/env python3
"""Builds the translated guides of Sugar Free Streak from the English pages.

The English page is the layout; its texts are replaced, in order, by the lines
of guides/<language>.txt. Links are written [text](n), n being the link's place
in the English line, bold **text**, and the coloured half of the heading *text*.
Texts every guide shares are in guides/common.json.

  python3 _tools/sugar-free-streak/guides.py --list what    the lines to translate
  python3 _tools/sugar-free-streak/guides.py                 writes every page

Jekyll skips folders that begin with an underscore, so this is not published.
"""
import html
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
APP = HERE.parent.parent / 'sugar-free-streak'
SITE = 'https://auratics.app/sugar-free-streak/'
GUIDES = {
    'what': 'what-happens-when-you-quit-sugar',
    'cravings': 'how-long-do-sugar-cravings-last',
    'month': '30-days-without-sugar',
    'apps': 'quit-sugar-apps',
}
LANGUAGES = ['es', 'de', 'pt', 'fr', 'tr', 'ja']
BLOCK = re.compile(r'(<(h1|h2|h3|p|li|th|td)(?: [^>]*)?>)(.*?)(</\2>)', re.S)
LINK = re.compile(r'<a href="([^"]*)"((?: [a-z]+="[^"]*")*)>(.*?)</a>', re.S)


def to_mark(inner):
    links = []

    def link(m):
        links.append((m.group(1), m.group(2)))
        return f'[{m.group(3)}]({len(links)})'

    text = LINK.sub(link, inner)
    text = re.sub(r'<strong>(.*?)</strong>', r'**\1**', text)
    text = re.sub(r'<em>(.*?)</em>', r'*\1*', text)
    return text, links


def from_mark(text, links):
    text = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', text)
    text = re.sub(r'\*(.+?)\*', r'<em>\1</em>', text)
    return re.sub(r'\[([^\]]+)\]\((\d+)\)', lambda m: '<a href="%s"%s>%s</a>' % (*links[int(m.group(2)) - 1], m.group(1)), text)


def article(page):
    """The part with the guide's own words: from the heading to the sources."""
    start = page.index('<div><h1>')
    end = page.index('<section class="g-block"><h2>Read next</h2>')
    return start, end


def segments(page):
    """Title, description, the picture's and the tables' labels, then every text in order."""
    start, end = article(page)
    body = page[start:end]
    head = [re.search(r'<title>(.*?)</title>', page).group(1), re.search(r'name="description" content="(.*?)"', page).group(1)]
    head += re.findall(r'<img src="[^"]*home/img/[^"]*"[^>]* alt="([^"]+)"', body)
    head += re.findall(r'role="region" aria-label="([^"]+)"', body)
    texts = [to_mark(m.group(3))[0] for m in BLOCK.finditer(body) if 'g-date' not in m.group(1)]
    if '<h2>How we compared</h2>' in page:
        note = page[page.index('<h2>How we compared</h2>'):page.index('<section class="cta"')]
        texts += [to_mark(m.group(3))[0] for m in BLOCK.finditer(note)]
    return head, texts


def mechanical(text, language, common):
    """The comparison's names, prices, ratings and dates: set by rule, not translated. None for a real text."""
    a = common[language]['auto'] if language else None
    if re.fullmatch(r'\[[^\]]+\]\(1\)', text):
        return text
    if text == 'Sugar':
        return a and a['sugar'] or (text if not a else None)
    if m := re.fullmatch(r'(\d)\.(\d) \(([\d,]+)\)', text):
        return text if not a else f'{m[1]}{a["decimal"]}{m[2]} ({m[3].replace(",", a["thousands"])})'
    if m := re.fullmatch(r'([A-Z][a-z]{2}) (\d+), (\d{4})', text):
        return text if not a else a['date'].format(d=m[2], m=a['months'][['Jun', 'Jul', 'Sep', 'Dec', 'Jan'].index(m[1])], y=m[3])
    if '$' in text and re.search(r'a (month|week|year)', text) and len(text) < 90 and '**' not in text and 'Premium' not in text:
        for old, new in (a['prices'] if a else {}).items():
            text = text.replace(old, new)
        return text
    return None


def numbers(text):
    text = re.sub(r'\]\(\d+\)', ']', text)
    return sorted(int(re.sub(r'\D', '', n)) for n in re.findall(r'\d+(?:[.,\u202f\u00a0 ]\d+)*', text))


def translations(language):
    out, key = {}, None
    for line in (HERE / 'guides' / f'{language}.txt').read_text('utf8').splitlines():
        if line.startswith('@'):
            key = line[1:].strip()
            out[key] = []
        elif line.strip():
            out[key].append(line.strip())
    return out


def build(guide, language, lines, common, slugs):
    page = (APP / GUIDES[guide] / 'index.html').read_text('utf8')
    c = common[language]
    head, texts = segments(page)
    given, lines = iter(lines), []
    for i, english in enumerate(head + texts):
        done = mechanical(english, language, common)
        lines.append(done if done is not None else next(given, ''))
        if not lines[-1]:
            raise SystemExit(f'{language} {guide}: too few lines, stopped at "{english}"')
    if left := list(given):
        raise SystemExit(f'{language} {guide}: {len(left)} lines too many, the first is "{left[0]}"')
    for english, line in zip(head + texts, lines):
        marks = lambda t: (sorted(re.findall(r'\]\((\d+)\)', t)), t.count('**'), len(re.findall(r'(?<!\*)\*(?!\*)', t)))
        if marks(english) != marks(line):
            raise SystemExit(f'{language} {guide}: links or bold differ\n  {english}\n  {line}')
        if numbers(english) != numbers(line):
            print(f'  {language} {guide}: numbers {numbers(english)} -> {numbers(line)} | {line[:90]}')
    new_head, new_texts = lines[:len(head)], iter(lines[len(head):])

    def texts_in(part):
        def one(m):
            if 'g-date' in m.group(1):
                return m.group(1) + c.get(f'date_{guide}', c['date']) + m.group(4)
            return m.group(1) + from_mark(next(new_texts), to_mark(m.group(3))[1]) + m.group(4)
        return BLOCK.sub(one, part)

    start, end = article(page)
    body = texts_in(page[start:end])
    for old, new in zip(head[2:], new_head[2:]):
        body = body.replace(f'"{old}"', f'"{html.escape(new)}"')
    rest = page[end:]
    if '<h2>How we compared</h2>' in rest:
        a, b = rest.index('<h2>How we compared</h2>'), rest.index('<section class="cta"')
        rest = rest[:a] + texts_in(rest[a:b]) + rest[b:]
    else:
        a, b = rest.index('<h2>Sources</h2>'), rest.index('<section class="cta"')
        note = rest[a:b].replace('<h2>Sources</h2>', f'<h2>{c["sources"]}</h2>')
        for old, new in common['sources'].items():
            note = note.replace(f'>{old}</a>', f'>{new[language]}</a>')
        note = re.sub(r' and others,', ' et al.,', note)
        ps = re.findall(r'<p>.*?</p>', note)
        note = note.replace(ps[0], f'<p>{c["medical"]}</p>').replace(ps[1], f'<p>{c["makers"]}</p>')
        rest = rest[:a] + note + rest[b:]
    rest = rest.replace('<h2>Read next</h2>', f'<h2>{c["next"]}</h2>')
    for key, slug in GUIDES.items():
        english = {'what': 'What happens when you quit sugar', 'cravings': 'How long sugar cravings last',
                   'month': '30 days without sugar', 'apps': 'Quit-sugar apps compared'}[key]
        rest = rest.replace(f'<a href="../{slug}/">{english}</a>', f'<a href="../{slug}/">{c[key]}</a>')
    rest = re.sub(r'(<section class="cta".*?)<h2>.*?</h2><p>.*?</p>', lambda m: f'{m.group(1)}<h2>{c["cta"]}</h2><p>{c["free"]}</p>', rest, flags=re.S)
    for old, new in [('Home', 'home'), ('Privacy policy', 'privacy'), ('Terms of use', 'terms'), ('Support', 'support')]:
        rest = rest.replace(f'>{old}</a>', f'>{c[new]}</a>')
    rest = rest.replace('Download on the App Store', c['appstore']).replace('Get it on Google Play', c['play'])

    url = f'{SITE}{language}/{slugs[guide]}/'
    top = page[:start]
    top = top[:top.index('<script type="application/ld+json">')] + '@@LD@@' + top[top.index('</script>') + 9:]
    top = top.replace('<html lang="en">', f'<html lang="{c["html"]}">').replace(head[0], new_head[0]).replace(head[1], html.escape(new_head[1], quote=True))
    top = top.replace(f'{SITE}{GUIDES[guide]}/', url).replace('home/img/share.jpg', f'home/img/{language}/share.jpg')
    top = top.replace('<span>Sugar Free Streak</span>', f'<span>{c["name"]}</span>').replace('>Get the app</a>', f'>{c["get"]}</a>')
    top = re.sub(r'\n  <link rel="alternate"[^\n]*', '', top)
    top = top.replace(f'<link rel="canonical" href="{url}">', f'<link rel="canonical" href="{url}">' + alternates(guide))
    top = top.replace('<meta property="og:type" content="article">', f'<meta property="og:type" content="article">\n  <meta property="og:locale" content="{c["locale"]}">')

    graph = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', page, re.S).group(1))
    questions = [html.unescape(re.sub('<[^>]+>', '', x)) for x in
                 re.findall(r'<h3>(.*?)</h3><p>(.*?)</p>', body[body.rindex('<section class="g-block">'):], re.S) for x in x]
    for node in graph['@graph']:
        if node['@type'] == 'Article':
            node.update({k: url for k in ('@id', 'url', 'mainEntityOfPage')}, headline=html.unescape(new_head[0]), description=html.unescape(new_head[1]),
                        inLanguage=c['html'], image=f'{SITE}assets/home/img/{language}/share.jpg')
        elif node['@type'] == 'MobileApplication':
            node.update(name=c['name'], alternateName='Sugar Free Streak', url=f'{SITE}{language}/', description=c['about'])
        elif node['@type'] == 'FAQPage':
            assert len(questions) == 2 * len(node['mainEntity'])
            for i, q in enumerate(node['mainEntity']):
                q['name'], q['acceptedAnswer']['text'] = questions[2 * i], questions[2 * i + 1]
    top = top.replace('@@LD@@', '<script type="application/ld+json">' + json.dumps(graph, ensure_ascii=False) + '</script>')

    out = top + body + rest
    out = out.replace('../assets/', '../../assets/')
    out = re.sub(r'home/img/([a-z]+)\.webp', rf'home/img/{language}/\1.webp', out)
    out = out.replace('home/img/appstore-badge.svg', f'home/img/{language}/appstore-badge.svg').replace('home/img/googleplay-badge.png', f'home/img/{language}/googleplay-badge.png')
    for key, slug in GUIDES.items():
        out = out.replace(f'href="../{slug}/"', f'href="../{slugs[key]}/"')
    folder = APP / language / slugs[guide]
    folder.mkdir(parents=True, exist_ok=True)
    (folder / 'index.html').write_text(out, 'utf8')


def alternates(guide):
    slugs = json.loads((HERE / 'guides' / 'common.json').read_text('utf8'))['slugs']
    rows = [('en', f'{SITE}{GUIDES[guide]}/')] + [(l, f'{SITE}{l}/{slugs[l][guide]}/') for l in LANGUAGES]
    rows.append(('x-default', rows[0][1]))
    return ''.join(f'\n  <link rel="alternate" hreflang="{l}" href="{u}">' for l, u in rows)


def main():
    if sys.argv[1:2] == ['--list']:
        head, texts = segments((APP / GUIDES[sys.argv[2]] / 'index.html').read_text('utf8'))
        print('\n'.join(t for t in head + texts if mechanical(t, None, None) is None))
        return
    common = json.loads((HERE / 'guides' / 'common.json').read_text('utf8'))
    for guide, slug in GUIDES.items():
        # The English page names its translations too.
        path = APP / slug / 'index.html'
        page = re.sub(r'\n  <link rel="alternate"[^\n]*', '', path.read_text('utf8'))
        path.write_text(re.sub(r'(<link rel="canonical"[^\n]*>)', lambda m: m.group(1) + alternates(guide), page), 'utf8')
    for language in sys.argv[1:] or LANGUAGES:
        lines = translations(language)
        for guide in GUIDES:
            build(guide, language, lines[guide], common, common['slugs'][language])
        print(language, 'written')


if __name__ == '__main__':
    main()
