"""The instruments. Recorded ones are VS Chamber Orchestra: Community Edition (Versilian Studios, CC0) and, for the guitar and the
voices, FluidR3 GM (Frank Wen, CC BY 3.0, as cut up for MIDI.js). Each is fetched once and kept in the working folder."""
import os, re, subprocess, tempfile, urllib.parse, numpy as np
from scipy.io import wavfile
from scipy.signal import resample
SR = 48000; WORK = os.environ.get('WORK') or os.path.join(tempfile.gettempdir(), 'potted-history-sound'); WAV = WORK + '/wav'; os.makedirs(WAV, exist_ok=True)
VS = 'https://raw.githubusercontent.com/sgossner/VSCO-2-CE/SFZ/'; FL = 'https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM/'
NAMES = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}; NAMES.update({'Db': 1, 'Eb': 3, 'Gb': 6, 'Ab': 8, 'Bb': 10})
def m(n):
    if isinstance(n, (int, float)): return n
    a = re.match(r'([A-G][#b]?)(-?\d)$', n); return NAMES[a.group(1)] + 12 * (int(a.group(2)) + 1)
def get(url, to):
    if not os.path.exists(to) or os.path.getsize(to) < 200:
        r = subprocess.run(['curl', '-sf', '--retry', '3', '-m', '90', '-o', to, url]); 
        if r.returncode: raise IOError('not fetched: ' + url)
    return to
def sfz(name):
    p = get(VS + name + '.sfz', f'{WORK}/{name}.sfz'); s = open(p, encoding='latin-1').read(); base = re.search(r'default_path=(.*)', s).group(1).strip().replace('\\', '/'); regs, grp, glo = [], {}, {}
    for part in re.split(r'(?=<(?:region|group|global|control)>)', s):
        h = re.match(r'<(\w+)>', part); 
        if not h: continue
        d = dict(re.findall(r'^\s*(\w+)=(.+?)\s*$', part, re.M)); more = dict(re.findall(r'(\w+)=([\d.\-]+)', part)); d = {**more, **d}
        if h.group(1) == 'group': grp = d
        elif h.group(1) == 'global': glo = d
        elif h.group(1) == 'region': regs.append({**glo, **grp, **d})
    return base, regs
def read(path):
    sr, a = wavfile.read(path); a = a.astype(np.float64) / (2 ** 31 if a.dtype == np.int32 else 2 ** 15 if a.dtype == np.int16 else 1); return sr, a if a.ndim == 2 else np.stack([a, a], 1)
def decode(path):
    w = path + '.wav'
    if not os.path.exists(w): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', path, '-ar', str(SR), '-ac', '2', w], check=True)
    return read(w)
class Sfz:
    def __init__(self, name): self.name = name; self.base, self.regs = sfz(name); self.cache = {}; self.turn = {}
    def pick(self, k, v):
        q = [r for r in self.regs if int(float(r.get('lokey', 0))) <= k <= int(float(r.get('hikey', 127))) and int(float(r.get('lovel', 0))) <= v <= int(float(r.get('hivel', 127)))]
        if not q: q = sorted(self.regs, key=lambda r: abs(float(r['pitch_keycenter']) - k))[:1]
        i = self.turn.get(k, 0); self.turn[k] = i + 1; return q[i % len(q)]
    def raw(self, midi, vel):
        r = self.pick(int(round(midi)), vel); f = r['sample'].strip().replace('\\', '/'); key = (f, round(midi, 3))
        if key not in self.cache:
            loc = get(VS + urllib.parse.quote(self.base + f), f'{WAV}/{self.name}_{re.sub("[^A-Za-z0-9.]+", "_", f)}'); sr, a = read(loc); ratio = 2 ** ((midi - float(r['pitch_keycenter'])) / 12) * sr / SR
            a = a[:int(sr * 9)]; n = int(len(a) / ratio); self.cache[key] = resample(np.concatenate([a, np.zeros((int(sr * .05), 2))]), int((len(a) + int(sr * .05)) / ratio), axis=0)[:n]
        return self.cache[key] * 10 ** (float(r.get('volume', 0)) / 20)
class Fluid:
    def __init__(self, name): self.name = name; self.cache = {}
    def raw(self, midi, vel):
        k = int(round(midi)); key = round(midi, 3)
        if key not in self.cache:
            n = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'][k % 12] + str(k // 12 - 1); p = get(f'{FL}{self.name}-mp3/{n}.mp3', f'{WAV}/{self.name}_{n}.mp3'); sr, a = decode(p); thr = np.abs(a).max() * .02; i = int(np.argmax(np.abs(a).max(1) > thr)); a = a[max(0, i - 48):]
            if abs(midi - k) > 1e-3: a = resample(a, int(len(a) / 2 ** ((midi - k) / 12)), axis=0)
            self.cache[key] = a
        return self.cache[key]
