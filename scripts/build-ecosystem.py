#!/usr/bin/env python3
"""Build /ecosystem's data.json and stills (docs/pages/ecosystem-index.md).

Usage:  python3 scripts/build-ecosystem.py <families.json>

<families.json> is what bsp-mcp-server's scripts/families/gather.py writes (read only, about a minute):
every family on beach.happyseaurchin.com with its phase, its page, the families it names and the threads it
shares. Beside it this reads, from this repo: the jungle beach's pieces, suns, items and ripe list
(animations/jungle-beach.html), the constellation of the maths' stills (constellation/imgs.js) and the
site's share stills (animations/*.jpg). It writes ecosystem/data.json, and cuts each still it has no copy
of yet to 380 by 200 in ecosystem/stills/ (macOS sips, or Pillow where there is no sips). Where each proposal
stands, its ring and its sun, is a first reading kept in the tables below: move one there and run this again."""
import json, re, os, sys, base64, subprocess, collections, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'ecosystem')
H = 'https://happyseaurchin.com/'
if len(sys.argv) != 2:
    sys.exit(__doc__)
G_ = json.load(open(sys.argv[1]))
FAM, TIES = G_['families'], G_['ties']
JB = open(os.path.join(ROOT, 'animations/jungle-beach.html')).read()


def unq(s):
    return json.loads('"' + s + '"')


# ---- the jungle beach as it stands: seven pieces, its suns and their items ----
PIECES = []
for m in re.finditer(r'\{id:"([^"]+)", t:"([^"]+)", where:"([^"]+)", col:"(#[0-9a-f]+)",(?: heart:true,)? two:\{t:"([^"]+)", id:"([^"]+)"\},\s*\n\s*b:"((?:[^"\\]|\\.)*)"\}', JB):
    PIECES.append(dict(id=m[1], t=m[2], where=m[3], col=m[4], two=dict(t=m[5], id=m[6]), b=unq(m[7])))
assert len(PIECES) == 7, len(PIECES)
gsrc = JB[JB.index('const G = ['):JB.index('const RIPE')]
SUNS, ITEMS, cur = {}, [], None
for line in gsrc.split('\n'):
    m = re.search(r'\{id:"([^"]+)", t:"([^"]+)", pc:(\d), cell:\[[^\]]+\], line:"([^"]+)",', line)
    if m:
        SUNS[m[1]] = dict(id=m[1], t=m[2], p=int(m[3]), line=unq(m[4]))
        cur = m[1]
    # an item may carry its own two-pager as a fifth field, {t:"...", id:"..."} (since 17 December 2026)
    for im in re.finditer(r'\["([^"]+)",(\d),"((?:[^"\\]|\\.)*)",(?:H\+"([^"]*)"|P\+"([^"]*)"|"([^"]*)")(?:,\{t:"[^"]*", id:"[^"]*"\})?\]', line):
        url = (H + im[4]) if im[4] is not None else (H + 'proposal/' + im[5]) if im[5] is not None else (im[6] or '')
        ITEMS.append(dict(name=im[1], sun=cur, line=unq(im[3]), url=url))
rm = re.search(r'const RIPE = (\{[\s\S]*?\});', JB)
RIPE = json.loads(re.sub(r'([{,]\s*)"?([a-z0-9-]+)"?\s*:', r'\1"\2":', rm[1]))
PI = {p['id']: i for i, p in enumerate(PIECES)}

# ---- a first reading of the rings: C the ground (physics), T the systems (chemistry), K the rim ----
CENTRE = {'pscale blocks', 'code as blocks', 'time nesting', 'pscale-native', 'coloured stigmergy', 'host-proof',
          'who answers', 'open KV server beach', 'the constellation'}
SYSTEMS = {'pscale mod', 'schematics', 'letterbox', 'shell indexes', 'loom', 'happening', 'weft-bee',
           'first contact', 'health check', 'kin', 'threads', 'the Shore', 'experience points', 'value weighting',
           'commons bank', 'middle point', 'talk index', 'run-up', 'determinacy', 'passing it on', 'SAND trust network',
           '24-hour network', 'availability', 'power-with', 'Y-ray', 'relay', 'game arcade', 'Nomad', 'game ecology',
           'interplug', 'character block', 'visual consistency', 'the decision block'}
ITEM_FAM = {'value weighting': 'value-weightings', 'LERO network': 'leros-on-the-commons'}
ITEM_ID = {'pscale blocks': 'pscale-block', 'the constellation': 'constellation', 'the glass wall': 'the-glass-wall', 'Glass 2': 'glass',
           'How are you listening?': 'listening', 'XQ, by trying it': 'xq', 'Verso': 'verso', 'RC app': 'rc-app',
           'Sundial House': 'sundial-house', 'Fotronic 3D': 'fotronic-3d', 'state-status': 'state-status'}
ITEM_TITLE = {'pscale blocks': 'The pscale block', 'the constellation': 'The constellation of the maths',
              'open KV server beach': 'Open KV server beach', 'LERO network': 'LEROs on the Commons'}
# families the jungle beach doesn't hold yet: title, sun, ring
NEW = {
 'ai-visibility': ('AI visibility', 'first-contact', 'T'),
 'bayes-seed': ('Bayes inside the seed', 'xq', 'K'),
 'beach-schematic': ("The beach's schematic", 'pscale-blocks', 'T'),
 'blip': ('The blip', 'silo-buster', 'K'),
 'clerk-trial': ('The clerk trial', 'silo-buster', 'K'),
 'complex-systems': ('Complex system comparisons', 'xq', 'K'),
 'conductor': ('Conductor', 'verso-convo', 'K'),
 'conductor-calls': ("Conductor's calls", 'verso-convo', 'K'),
 'connect-settle-ask': ('Connect. Settle. Ask.', 'power-with', 'K'),
 'connect-your-ai': ('Connect your AI', 'first-contact', 'K'),
 'cup': ('The cup', 'coil-fotronic', 'K'),
 'delve-world': ('Delve world', 'onen', 'K'),
 'experiential-set': ('The experiential set', 'power-with', 'K'),
 'festival-of-numbers': ('Festival of numbers', 'education', 'K'),
 'field-equation-synthesis-by-keel-opus-5-5': ('Field equation synthesis', 'xq', 'K'),
 'full-fulcrum': ('Full Fulcrum', 'xq', 'K'),
 'funnel-and-door': ('The funnel and the door', 'garden', 'K'),
 'game-universe': ('Game universe', 'game-ecology', 'K'),
 'ghost-racer-schematic': ("Ghost racer's schematic", 'coil-fotronic', 'T'),
 'greeting-system': ('The greeting system', 'power-with', 'K'),
 'initial-mapping': ('The initial mapping', 'xq', 'K'),
 'jungle-lights': ('Jungle lights', 'open-kv-beach', 'T'),
 'knowledge-keeping': ('Knowledge kept by AI birds', 'recovery', 'K'),
 'leros-phase-two': ('LEROs, phase two', 'recovery', 'K'),
 'leros-phase-three': ('LEROs, phase three', 'recovery', 'K'),
 'leros-phase-four': ('LEROs, phase four', 'recovery', 'K'),
 'leros-schematic': ('The LEROs schematic', 'recovery', 'T'),
 'levels': ('Levels', 'first-contact', 'T'),
 'life-work': ('matthewbushell.life', 'recovery', 'K'),
 'make-plug-play': ('Make. Plug. Play.', 'coil-fotronic', 'K'),
 'make-ticket-flow': ('Make. Ticket. Flow.', 'shore', 'T'),
 'make-your-shell': ('Make your shell', 'first-contact', 'K'),
 'how-the-beach-compares': ('How the beach compares', 'garden', 'K'),   # placed by hand on 31 December 2026 (artcraft.1)
 'market-gaps': ('Market gaps', 'garden', 'K'),
 'meet-scan-talk': ('Meet. Scan. Talk.', 'power-with', 'K'),
 'messes': ('Messes', 'verso-convo', 'K'),
 'mirror-maths': ('Mathematics in the mirror', 'xq', 'K'),
 'mistake-proofing': ('Mistake-proofing', 'open-kv-beach', 'T'),
 'narrative-aperture': ('Narrative aperture', 'xq', 'K'),
 'nearly-here': ('Nearly here', 'garden', 'K'),
 'nomad-matrix': ('Nomad matrix', 'onen', 'T'),
 'number-meets-people': ('Where number meets people', 'xq', 'K'),
 'o-page-unit': ('The o-page unit', 'pscale-blocks', 'T'),
 'p-and-np': ('P and NP, read in pscale', 'xq', 'K'),
 'pascal-spindle': ('Pascal under the spindle', 'xq', 'K'),
 'play-together-schematic': ('Play together', 'flock-world', 'T'),
 'plex': ('Plex', 'first-contact', 'T'),
 'presentation': ('The presentation', 'garden', 'K'),
 'proposal-phases': ('Proposal phases', 'open-kv-beach', 'T'),
 'pscale-strata': ('The four strata', 'pscale-blocks', 'C'),
 'quarter-turn': ('The quarter turn', 'xq', 'K'),
 'receptive-reflexivity': ('Receptive reflexivity', 'xq', 'K'),
 'relational-fractions': ('I, you and we as whole fractions', 'xq', 'K'),
 'round-table-field': ('Field equations from the round table', 'xq', 'K'),
 'salt-demo': ('The demo, for SALT', 'small-products', 'K'),
 'security-schematic': ('The security schematic', 'coloured-stigmergy', 'T'),
 'sed-network-matchup': ('Sed network matchup', 'power-with', 'K'),
 'self-selection': ('Self-selection', 'first-contact', 'T'),
 'sent-or-set-down': ('Sent, or set down', 'garden', 'K'),
 'strategy': ('Strategy, 3 December', 'garden', 'K'),
 'strategy-decisions': ('Strategy decisions, 9 December', 'garden', 'K'),
 'strategy-money': ('The second strategy hour', 'garden', 'K'),
 'systemic-fulcrum': ('Fulcrum, for people', 'xq', 'K'),
 'systemic-kernel': ('The systemic kernel', 'xq', 'K'),
 'systemics': ('Systemics', 'xq', 'K'),
 'tai-chi': ('Tai chi', 'power-with', 'K'),
 'tango': ('Tango', 'power-with', 'K'),
 'tango-tai-chi': ('Tango and tai chi', 'power-with', 'K'),
 'the-approach': ('The approach', 'onen', 'K'),
 'thirty-integrals': ('The thirty integrals', 'xq', 'K'),
 'thread-schematic': ("The thread's schematic", 'first-contact', 'T'),
 'three-tests': ('Three tests', 'garden', 'K'),
 'two-spines': ('Two spines, one niche', 'pscale-blocks', 'T'),
 'us-them-separator': ('The us–them separator', 'xq', 'K'),
 'verso-schematic': ("Verso's schematic", 'verso-convo', 'T'),
 'web-llm': ('The beach for WebLLM', 'pocket-beach', 'K'),
 # made after the snapshot of 15 December, placed on 18 December 2026 (ecosystem-constellation.2)
 'bodhi-through-fulcrum': ('Bodhi through Fulcrum', 'xq', 'K'),
 'leros-phase-five': ('LEROs, phase five', 'recovery', 'K'),
 'room-to-century': ('From this room to the century', 'silo-buster', 'K'),
 'shape-of-seeing': ('The shape of seeing', 'small-products', 'K'),
 'strategy-directions': ('The third strategy hour', 'garden', 'K'),
 'ticket-choices': ('Ticket choices', 'shore', 'T'),
 'what-lights-up': ('What lights up', 'xq', 'K'),
 # made after the reading of 18 December, placed on 31 December 2026 at David's 'Go ahead' (artcraft.1, keel's first reading)
 'across-patches': ('Across patches', 'game-ecology', 'T'),
 'before-anybody-knows': ('Before anybody knows', 'passing-it-on', 'K'),
 'blips-and-levels': ('Blips and levels', 'xq', 'K'),
 'breaking-bread': ('Breaking bread', 'passing-it-on', 'K'),
 'christmas-game': ('Make the Christmas game', 'coil-fotronic', 'K'),
 'core-architecture': ('Core architecture', 'pscale-blocks', 'T'),
 'couplets': ('Couplets', 'passing-it-on', 'T'),
 'did-you-see-it-coming': ('Did you see it coming?', 'xq', 'K'),
 'fractal-seed': ('The fractal seed', 'xq', 'K'),
 'in-our-hands': ('2027, in our hands', 'garden', 'K'),
 'it-takes-three': ('It takes three to go round', 'xq', 'K'),
 'k-game': ('The K game', 'passing-it-on', 'K'),
 'one-stream': ('One stream', 'real-estate', 'K'),
 'our-story': ('Your story', 'onen', 'K'),   # the page says Your story and its address says our-story, on purpose
 'pacts': ('Pacts', 'game-ecology', 'T'),
 'plug-and-list': ('Plug and list', 'coil-fotronic', 'T'),
 'salt-listening': ("SALT's listening", 'pocket-beach', 'K'),
 'salt-tools': ("SALT's tools", 'pocket-beach', 'K'),
 'semantic-bit': ('The semantic bit', 'xq', 'K'),
 'semantic-distance': ('Semantic distance', 'xq', 'K'),
 'soundings': ('Soundings', 'verso-convo', 'K'),
 'the-unknown-between-us': ('The unknown between us', 'xq', 'K'),
 'twists-windings-holes': ('Twists, windings and holes', 'xq', 'K'),
 'what-a-digit-is-worth': ('What a digit is worth', 'xq', 'K'),
 'what-sharing-saves': ('What sharing saves', 'garden', 'K'),
 'whose-is-it-to-settle': ('Whose is it to settle?', 'xq', 'K'),
 'why-peace-has-not-lasted': ('Why peace has not lasted', 'power-with', 'K'),
 'eighty-one-peacemakers': ('Eighty-one peacemakers', 'power-with', 'K'),
 # kept off every list until David said, and put on this one at his 'Yes' later that morning. Each keeps its noindex
 'company': ('Company', 'small-products', 'K'),
 'father-christmas': ('Father Christmas, please stop here', 'game-ecology', 'K'),
 'trifecta': ('What are the scissors for?', 'passing-it-on', 'K'),
 'why': ('Why we do what we do', 'power-with', 'K'),
 'why-2': ('Why we do what we do, second attempt', 'power-with', 'K'),
 # laws that many proposals stand on, with no phase of their own
 'now': ('Now', 'first-contact', 'T'),
 'genus-one': ('Genus-one, the pulse agent', 'first-contact', 'T'),
 'torus-mirror': ('The torus mirror', 'verso-convo', 'T'),
 'beach-venture': ('Beach venture, the clock pools attach to', 'onen', 'T'),
 'sea': ('The sea app', 'power-with', 'K'),
}
# a law beside its proposal is drawn as one card; the plex's five rungs as the plex
MERGE = {'thread': 'threads', 'arcade': 'game-arcade', 'string': 'the-string', 'convo': 'convo-app', 'one-eye': 'iris',
         'plex-0': 'plex', 'plex-1': 'plex', 'plex-2': 'plex', 'plex-3': 'plex', 'plex-4': 'plex',
         'your-part': 'our-story'}   # Your part was here for an hour before it was Your story
# pages David keeps off every list until he says where they go (their notes say so, and each page's head says noindex):
# named by the build and never placed. When he says, move one up into NEW. The first five went up on 31 December 2026
HELD = set()
PAGE = {'tango': H + 'proposal/tango',   # a page its law names that the site doesn't serve (checked 16 December 2026)
        # a crafted page the site serves that its law doesn't name yet (18 December 2026): its law's 6 still names the
        # plain page, which the card then keeps beside it
        'room-to-century': H + 'room-to-century',
        # its law stands under happyseaurchin's own latch and still says the page is to come (31 December 2026)
        'sonar-blip': H + 'sonar-blip',
        # families that name no kind, so /proposal says 'Not a proposal' of them (31 December 2026): a page of its own, or the walk,
        # which draws a family that's kept on the clock
        'availability': H + 'availability', 'onen-rpg': H + 'walk/onen-rpg', 'now': H + 'walk/now', 'genus-one': H + 'walk/genus-one',
        'torus-mirror': H + 'walk/torus-mirror', 'beach-venture': H + 'walk/beach-venture'}
# /proposal/<name> draws the form's own kinds (proposal, project, inquiry, complete, set aside), and any other kind only once it's on a
# list anybody can read (proposal.html, notOne). These are another kind and on none, so their cards offer no plain page. When one is
# listed, take it out of here
UNDRAWN = {'breaking-bread', 'clerk-trial', 'company', 'eighty-one-peacemakers', 'father-christmas', 'glass', 'life-work', 'make-ticket-flow',
           'systemic-fulcrum', 'systemic-kernel', 'trifecta', 'why', 'why-2'}
HUBS = {'threads', 'now'}        # named by so many that their lines show only when chosen
PLACEHOLDER = dict(id='spine-mirror-tree', t='Spine, mirror, tree', g='verso-convo', r='T', fam='', ph='not yet a proposal',
                   d="A spine, each hand's own mirror at the same addresses, and a tree read across them: the shape the LLM clerk, "
                     "the Convo and the mirror stand on. It has no proposal of its own yet; the idea stands in the four strata, "
                     "at chemistry.", u=H + 'pscale-strata')
# pages that are no family and not on the jungle beach yet, each placed by hand beside the cards it belongs with
# (glass.1, 18 December 2026); Glass 2 stood here until David's 'add glass to the jungle beach' the same evening, and is an
# item there now, beside Iris, its phase word kept below
PAGES = []
# the phase word of an item that is no family (Glass 2: David, 18 December 2026, 'it is an experiment')
ITEM_PH = {'Glass 2': 'experiment'}
# links David drew in words that no block makes yet (15 December 2026; Glass 2's two on 18 December 2026: to Iris, at his
# word, and to the four strata, the explainer its nine slides climb)
HAND = [('llm-clerk', 'spine-mirror-tree'), ('greeting-system', 'the-sea'), ('glass', 'iris'), ('glass', 'pscale-strata')]


def plain(fam):
    """The page that draws a family straight from its blocks: a schematic's is /schematic/<name>, a proposal's /proposal/<name>."""
    if fam.endswith('-schematic'):
        return H + 'schematic/' + fam
    return '' if fam in UNDRAWN else H + 'proposal/' + fam


def phase_word(ph):
    m = re.match(r'\s*phase:\s*([^—·;(]+)', ph or '', re.I)
    return m.group(1).strip().rstrip('.,') if m else ''


def first_line(root):
    t = root.split(' — ', 1)[1] if ' — ' in root else root
    t = re.sub(r'\s+', ' ', t).strip()
    m = re.match(r'(.{40,200}?[.:;])(\s|$)', t)
    t = m.group(1) if m else t[:200]
    return t[:1].upper() + t[1:]


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def fam_of(it):
    tail = it['url'].rstrip('/').split('/')[-1] if it['url'].startswith(H) else ''
    for c in (ITEM_FAM.get(it['name']), tail, slug(it['name']), re.sub(r'^the-', '', slug(it['name']))):
        if c and c in FAM:
            return c
    return ''


nodes, by = [], {}


def add(n):
    assert n['id'] not in by, n['id']
    nodes.append(n)
    by[n['id']] = n


for it in ITEMS:
    name, sun = it['name'], it['sun']
    fam = fam_of(it)
    r = FAM.get(fam, {})
    rp = RIPE.get(sun)
    add(dict(id=ITEM_ID.get(name) or fam or slug(name), t=ITEM_TITLE.get(name) or (name if name.startswith('pscale') else name[:1].upper() + name[1:]),
             r='C' if name in CENTRE else 'T' if name in SYSTEMS else 'K', p=SUNS[sun]['p'], g=sun, fam=fam,
             ph=phase_word(r.get('phase', '')) or ITEM_PH.get(name, ''), d=it['line'] or (first_line(r['root']) if r else SUNS[sun]['line']),
             u=it['url'] or PAGE.get(fam) or r.get('page') or (plain(fam) if fam else ''),
             a=plain(fam) if fam and r.get('phase') else '', jb=1,
             ripe=1 if (rp is True or (isinstance(rp, list) and name in rp)) else 0))
for fam, (title, sun, ring) in NEW.items():
    r = FAM[fam]
    page = PAGE.get(fam) or r.get('page') or ''
    add(dict(id=fam, t=title, r=ring, p=SUNS[sun]['p'], g=sun, fam=fam, ph=phase_word(r.get('phase', '')),
             d=first_line(r['root']), u=page or plain(fam),
             a=plain(fam) if page and r.get('phase') else '', jb=0, ripe=0))
add(dict(PLACEHOLDER, p=SUNS['verso-convo']['p'], a='', jb=0, ripe=0))
for pg in PAGES:
    add(dict(pg, p=SUNS[pg['g']]['p'], a='', jb=0, ripe=0))
for n in nodes:  # a plain page that is the page itself is said once
    if n['a'] == n['u']:
        n['a'] = ''

# ---- links: the gather's ties between families, carried to the cards that hold them ----
f2n = {n['fam']: n['id'] for n in nodes if n['fam']}
for a, b in MERGE.items():
    f2n[a] = f2n.get(b, b)
pair = {}
for t in TIES:
    a, b = f2n.get(t['a']), f2n.get(t['b'])
    if not a or not b or a == b or a not in by or b not in by:
        continue
    e = pair.setdefault(tuple(sorted((a, b))), dict(s=0, refs=0))
    e['s'] += t['score']
    e['refs'] += sum(t['refs'].values())
best = collections.defaultdict(list)
for (a, b), e in pair.items():
    if not ({a, b} & HUBS):
        best[a].append((e['s'], a, b))
        best[b].append((e['s'], a, b))
# each card's three strongest; where two are as strong, the one in the same sun first, then in the same piece (31 December
# 2026: until then the alphabet settled it, and How the beach compares lost Market gaps, its sister, to a name nearer z)
near = lambda a, b: (by[a]['g'] == by[b]['g'], by[a]['p'] == by[b]['p'])
keep = {(a, b) for lst in best.values() for s, _, a, b in sorted(((s, near(a, b), a, b) for s, a, b in lst), reverse=True)[:3]}
keep |= {k for k, e in pair.items() if (e['s'] >= 6 or e['refs'] >= 3) and not (set(k) & HUBS)}  # and any strongly named
edges = [[a, b, 'u' if set((a, b)) & HUBS else ('n' if e['refs'] else 's'), e['s']]
         for (a, b), e in sorted(pair.items()) if set((a, b)) & HUBS or (a, b) in keep]
have = {(e[0], e[1]) for e in edges} | {(e[1], e[0]) for e in edges}
edges += [[a, b, 'h', 0] for a, b in HAND if (a, b) not in have]
edges += [['constellation', n['id'], 'u', 0] for n in nodes
          if n['p'] == PI['maths'] and n['r'] == 'K' and ('constellation', n['id']) not in have]

# ---- pictures: keel's maths stills first, then the site's share stills, cut to 380 by 200 ----
MATHS = dict(re.findall(r'"([a-z0-9-]+)":"(data:image/jpeg;base64,[^"]+)"', open(os.path.join(ROOT, 'constellation/imgs.js')).read()))
SITE = {f[:-4] for f in os.listdir(os.path.join(ROOT, 'animations')) if f.endswith('.jpg')}
ALIAS = {'the-glass-wall': 'film-glass-wall', 'verso': 'verso-schematic'}
os.makedirs(os.path.join(OUT, 'stills'), exist_ok=True)


def cut(src, dst):
    """The widest 1.9:1 frame at the still's centre, at 380 by 200, JPEG at 72: macOS sips, or Pillow where
    there is no sips (a Linux seat, 18 December 2026)."""
    if not shutil.which('sips'):
        from PIL import Image
        im = Image.open(src).convert('RGB')
        w, h = im.size
        cw, ch = (w, round(w / 1.9)) if w / h < 1.9 else (round(h * 1.9), h)
        x, y = (w - cw) // 2, (h - ch) // 2
        im.crop((x, y, x + cw, y + ch)).resize((380, 200), Image.LANCZOS).save(dst, 'JPEG', quality=72)
        return
    w, h = [int(x) for x in re.findall(r'pixel(?:Width|Height): (\d+)', subprocess.run(
        ['sips', '-g', 'pixelWidth', '-g', 'pixelHeight', src], capture_output=True, text=True).stdout)]
    cw, ch = (w, round(w / 1.9)) if w / h < 1.9 else (round(h * 1.9), h)
    tmp = dst + '.crop.jpg'
    subprocess.run(['sips', '--cropToHeightWidth', str(ch), str(cw), src, '--out', tmp], capture_output=True, check=True)
    subprocess.run(['sips', '-z', '200', '380', '-s', 'formatOptions', '72', tmp, '--out', dst], capture_output=True, check=True)
    os.remove(tmp)


def page_slug(u):
    m = re.match(r'https://happyseaurchin\.com/(?:animations/)?([a-z0-9-]+)/?$', u or '')
    return m[1] if m else ''


for n in nodes:
    dst = os.path.join(OUT, 'stills', n['id'] + '.jpg')
    n['img'] = 0
    if n['id'] == 'spine-mirror-tree':
        continue
    cands = [c for c in (n['id'], n['fam'], ALIAS.get(n['id'], ''), page_slug(n['u'])) if c]
    if os.path.exists(dst):
        n['img'] = 1
        continue
    for c in cands:
        if c in MATHS:
            open(dst, 'wb').write(base64.b64decode(MATHS[c].split(',', 1)[1]))
            n['img'] = 1
            break
        if c in SITE and c != 'ecosystem':
            cut(os.path.join(ROOT, 'animations', c + '.jpg'), dst)
            n['img'] = 1
            break

made = re.sub(r'^0', '', __import__('time').strftime('%d %B %Y', __import__('time').strptime(G_['read_at'][:10], '%Y-%m-%d')))
json.dump(dict(made=made, pieces=PIECES, suns=SUNS, nodes=nodes, edges=edges),
          open(os.path.join(OUT, 'data.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
c = collections.Counter(n['r'] for n in nodes)
print(f"{len(nodes)} cards: {c['C']} at the centre, {c['T']} systems, {c['K']} at the rim; "
      f"{sum(n['img'] for n in nodes)} with a picture; {len(edges)} lines {dict(collections.Counter(e[2] for e in edges))}; read {made}")
# a family whose law names its kind (function:proposal 7) and that stands nowhere: give it a line in NEW
unplaced = sorted(f for f, r in FAM.items() if r.get('phase') and f not in f2n and f not in HELD)
if HELD:
    print(f"{len(HELD)} kept off it until David says:", ', '.join(sorted(HELD)))
if unplaced:
    print(f"{len(unplaced)} families name their kind and stand nowhere yet (give each a line in NEW):", ', '.join(unplaced))
