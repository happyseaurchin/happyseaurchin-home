#!/usr/bin/env python3
"""What /pages, 'assorted pages' in the go menu, draws: every page on the site, newest first (28 Dec 2026, keel, lane levels.1).

    python3 scripts/build-pages.py            writes pages/list.json and any small picture it lacks (pages/stills/)
    python3 scripts/build-pages.py --check    says what would change, and writes nothing

Each page's title, line and picture are its own head's (title, description, og:image), with pages/words.json laid over
them where somebody has written better ones. Its day is the day its file first came into the repository, so run it on a
clone that has its history (git fetch --unshallow --filter=blob:none); without it, a page already listed keeps its day
and a new one takes its note's. A page that asks not to be found (robots noindex in its head, or X-Robots-Tag in
vercel.json) is left out, unless its head says <meta name="assorted-pages" content="yes"> too: search engines are asked to
pass it by, and this one list has it. The games are left out, since they have the arcade, and so is an address vercel.json
sends elsewhere. What is left out is kept as a number and never by name, so the page can tell a new one from one that is
meant to stay off. A page kept as a folder's index.html that reaches for its neighbours by their bare names is listed with
its slash, /mindflow/editor/, for without it the browser looks for them a folder up and the page comes out bare; a
redirect in vercel.json sends the address without one there too, so a new page like that needs its row there as well.

An entry is an address, a day, a title, a line, a small picture, and other words to find it by. The small picture is cut
from the page's og:image; a page that has none can have one put by hand at pages/stills/<its address, / as ->.jpg, 380 by
200, and shows its first letter until then.

/pages needs no run of this for a new page to show: it reads docs/pages/README.md, where every new page gets a row, and
takes what it doesn't know from the page itself. A run gives that page its small picture and saves the reader the asking."""
import html, json, os, re, subprocess, sys, unicodedata
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHECK = '--check' in sys.argv
SITE = 'https://happyseaurchin.com'
MONTHS = {m: i for i, m in enumerate('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(), 1)}
read = lambda p: open(os.path.join(R, p), encoding='utf8', errors='replace').read()
git = lambda *a: subprocess.run(('git',) + a, cwd=R, capture_output=True, text=True).stdout

def address(f):
    a = '/' + f[:-5]
    return a[:-6] or '/' if a.endswith('/index') else a

def known(a):                                   # FNV-1a, 32 bits, as pages.html does it
    n = 2166136261
    for b in a.encode(): n = ((n ^ b) * 16777619) & 0xffffffff
    return n

def day_of_note(f):
    p = 'docs/pages/' + f[:-5].replace('/', '-') + '.md'
    m = os.path.exists(os.path.join(R, p)) and re.search(r'\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (20\d\d)', read(p))
    return '%s-%02d-%02d' % (m.group(3), MONTHS[m.group(2)], int(m.group(1))) if m else ''

def slash(f, s):                                # the page only holds together at its address with a slash after it
    d = os.path.join(R, os.path.dirname(f))
    near = '|'.join(re.escape(x) for x in os.listdir(d) if x != 'index.html') or '$^'
    return '/' if f.endswith('/index.html') and re.search(r"""["'`(](?:\.\.?/|(?:%s)(?=[/"'`?]))""" % near, s) else ''

def head(s, pat):
    m = re.search(pat, s, re.S)
    return re.sub(r'\s+', ' ', html.unescape(m.group(1))).strip() if m else ''

def title(t):
    return re.sub(r'(^happyseaurchin · )|( [·—|-] (happyseaurchin|XQ|MindFlow|Xstream / Fulcrum|pscale packages)$)', '', t).strip()

def line(d, t):
    d = re.sub(r'^' + re.escape(t) + r'[:.,—-]* +', '', d, flags=re.I)
    if len(d) > 112:
        one = re.match(r'.{24,112}?[.!?](?= )', d)
        d = one.group(0) if one else re.sub(r'[ ,;:—-]+\S*$', '', d[:110]) + '…'
    return d[:1].upper() + d[1:]

def plain(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if not unicodedata.combining(c)).replace('\u2019', "'")

COMMON = set('the and for with that this from into its it\'s are was were has have had not but who what when where which how one two you your their them they there than then over under each every any all can may will would could should own out off our his her she him about made make makes page beach'.split())
def others(s, seen):                            # the words of a page's own account that its title and line don't already hold
    out = []
    for x in re.findall(r"[\w'-]{3,}", plain(s)):
        if x not in COMMON and x not in seen and x not in out: out.append(x)
    return ' '.join(out)

words = json.loads(read('pages/words.json'))
leave = set(words['leave'])
hidden = lambda a, s: any(p.match(a) for p in off) or re.search(r'<meta[^>]+name="robots"[^>]+noindex', s)
wanted = lambda s: re.search(r'<meta name="assorted-pages" content="yes">', s)
site = json.loads(read('vercel.json'))
off = [re.compile('^' + re.sub(r':\w+', '[^/]+', h['source']) + '$') for h in site['headers'] if any(x['key'] == 'X-Robots-Tag' for x in h['headers'])]
moved = {r['source'] for r in site['redirects'] if r['destination'].rstrip('/') != r['source']}   # to its own address with a slash is the same page
was = {}
try: was = {p[0].rstrip('/'): p for p in json.loads(read('pages/list.json'))['pages']}
except FileNotFoundError: pass
first, d, whole = {}, '', not os.path.exists(os.path.join(R, '.git', 'shallow'))
for l in git('log', '--format=@%ad', '--date=format:%Y-%m-%d %H:%M', '--name-status', '--no-renames', '--', '*.html').split('\n'):
    if l.startswith('@'): d = l[1:]
    elif l.startswith('A\t'): first[l[2:]] = d

pages, kept_off, made = [], [], 0
for f in git('ls-files', '-co', '--exclude-standard', '*.html').split('\n'):
    if not f or f.startswith(('docs/', 'vendor/', 'node_modules/', 'games/')): continue
    a, s = address(f), read(f)
    if a in leave or a in moved or (hidden(a, s) and not wanted(s)):
        kept_off.append(known(a)); continue
    t = head(s, r'<title>(.*?)</title>'); says = head(s, r'name="description"\s+content="([^"]*)"')
    still = head(s, r'property="og:image"\s+content="([^"]*)"').replace(SITE, '')
    t = title(t) or a
    day = first.get(f, '') if whole else ''
    day = day or (was[a][1] if a in was else day_of_note(f))
    full = t + ' ' + says
    by_hand = words.get(a)
    says = line(says, t)
    if by_hand: t, says, full = by_hand[0] or t, by_hand[1] or says, full + ' ' + ' '.join(by_hand[2:])
    slug = a.strip('/').replace('/', '-'); small = ''
    if os.path.exists(f'{R}/ecosystem/stills/{a.split("/")[-1]}.jpg'): small = f'/ecosystem/stills/{a.split("/")[-1]}.jpg'
    else:
        own = f'pages/stills/{slug}.jpg'
        lacks = not os.path.exists(f'{R}/{own}') and still.startswith('/') and os.path.exists(R + still)
        if lacks:
            made += 1
            if not CHECK:
                from PIL import Image, ImageOps
                ImageOps.fit(Image.open(R + still).convert('RGB'), (380, 200), Image.LANCZOS, centering=(.5, .3)).save(f'{R}/{own}', quality=78, optimize=True, progressive=True)
        if lacks or os.path.exists(f'{R}/{own}'): small = '/' + own
    seen = set(re.findall(r"[\w'-]{3,}", plain(' '.join([t, says, re.sub(r'[/-]', ' ', a)]))))
    pages.append([a + slash(f, s), day, t, says, small, others(full, seen)])
pages.sort(key=lambda p: p[0]); pages.sort(key=lambda p: p[1], reverse=True)
out = '{"off":' + json.dumps(sorted(kept_off), separators=(',', ':')) + ',\n"pages":[\n' + ',\n'.join(json.dumps(p, ensure_ascii=False, separators=(',', ':')) for p in pages) + '\n]}\n'
new = [p[0] for p in pages if p[0].rstrip('/') not in was]
print(f'{len(pages)} pages, {len(kept_off)} left out, {len(new)} new here, {made} small pictures made' + ('' if whole else ' (no history in this clone: days from the list and the notes)'))
if CHECK: print('would change' if not os.path.exists(f'{R}/pages/list.json') or read('pages/list.json') != out else 'nothing would change'); print('\n'.join(new[:40]))
else: open(f'{R}/pages/list.json', 'w', encoding='utf8').write(out)
