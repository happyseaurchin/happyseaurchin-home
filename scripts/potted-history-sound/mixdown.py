"""Make the soundtrack of /potted-history (docs/pages/potted-history.md): the tune (score.py) and the noises (foley.py) put together.

Usage:  python3 scripts/potted-history-sound/mixdown.py        (writes potted-history/tune.mp3; a minute, and a few more the first time)

Needs numpy, scipy and ffmpeg. The instruments and the recorded noises are fetched once into WORK (a folder in the system's temporary
one unless it's set). Every time in score.py and foley.py is the film's own clock in seconds, as potted-history/film.js draws it, and
times.json holds the moments that its arithmetic gives: the letters, the boxes, the pots. Parts one and two are lifted a little, so
that a phone's small speaker gives them."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from band import *; import json
T_ = np.arange(int((LEN + 1) * SR)) / SR
def curve(*p): return dB(np.interp(T_, p[0::2], p[1::2]))[:, None]
MUS = curve(0, 3, 2.99, 3, 3.0, -1, 7.9, -1, 8.2, 3, 36.2, 3, 36.3, 4, 44.3, 4, 44.4, -1, 49.8, -1, 49.9, 4, 51.9, 4, 52, 6, 55.7, 6, 55.8, 1.5, 58.3, 0, 60.6, 0, 62.6, 1.5, 63.9, 1.5, 64, -2, 75.5, -2, 76.6, 3, 79, 3, 80.9, -1, 82.0, -2.5, 84, -3, 86.2, -2, 92, -.5, 104.3, -.5, 107.4, -1, 107.7, -2, 111.2, -2, 111.4, -5, 112.3, -3.5, 112.6, 0, 115, 0)
NOI = curve(0, 2, 2.99, 2, 3, 0, 44.4, 1.5, 49.9, 2, 55.7, 2, 55.9, -1, 63.2, -1, 63.3, 1, 64, 2, 76.7, 2, 81, 1, 92, 1.5, 115, 1.5)
def limit(x, top=dB(-1.6), look=int(.004 * SR), rel=.09): # catches the peaks, four times oversampled so that none hides between samples
    from scipy.signal import resample_poly; from scipy.ndimage import minimum_filter1d, uniform_filter1d
    p = np.maximum(np.abs(resample_poly(x, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1), np.abs(x).max(1)); g = np.minimum(1, top / np.maximum(p, 1e-9)); g = minimum_filter1d(g, 2 * look + 1); y = 1.; k = 1 - np.exp(-1 / (rel * SR)); out = np.empty(len(g))
    for i in range(0, len(g), 16):
        q = g[i:i + 16].min(); y = q if q < y else y + (q - y) * k * 16; out[i:i + 16] = y
    return x * uniform_filter1d(out, look)[:, None]
def mix(target=-17.5):
    from score import PARTS; from foley import noises
    tune, noise = Reel(), Reel()
    for f in PARTS: [tune.lay(*s.out()) for s in f()]
    R.bit_generator.state = R0; [noise.lay(*s.out()) for s in noises()]
    n = min(len(tune.x), len(T_)); x = nz.hp(tune.x[:n] * MUS[:n] + noise.x[:n] * NOI[:n], 32); x *= dB(target - lufs(x[:int(LEN * SR)]))
    for _ in range(2): x = x * dB(target - lufs(limit(x)[:int(LEN * SR)]))
    y = limit(x)[:int(round(LEN * SR))].copy(); f = int(.05 * SR); y[-f:] *= np.linspace(1, 0, f)[:, None]; return y
if __name__ == '__main__':
    y = mix(); out = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'potted-history', 'tune.mp3') if len(sys.argv) < 2 else sys.argv[1]
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', *([] if out.endswith('.wav') else ['-c:a', 'libmp3lame', '-b:a', '160k', '-metadata', 'title=A potted history']), *(['-c:a', 'pcm_s24le'] if out.endswith('.wav') else []), out], input=y.astype('<f4').tobytes(), check=True)
    print(out, round(lufs(y), 1), 'LUFS, peak', round(20 * np.log10(np.abs(y).max()), 2), 'dB')
