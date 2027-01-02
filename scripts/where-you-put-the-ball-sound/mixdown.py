"""Make the soundtrack of /where-you-put-the-ball (docs/pages/where-you-put-the-ball.md): the tune (score.py) and the noises (foley.py) put together.

Usage:  python3 scripts/where-you-put-the-ball-sound/mixdown.py        (writes where-you-put-the-ball/tune.mp3; about three minutes, and a few more the first time)

Needs numpy, scipy and ffmpeg, and its neighbour scripts/potted-history-sound, whose band it borrows. The instruments and the recorded noises are
fetched once into WORK (a folder in the system's temporary one unless it's set). Every time in score.py and foley.py is the film's own clock in
seconds, as where-you-put-the-ball/film.js draws it. places.json says where everybody in the room is as the view turns, so that the sound turns with it."""
from foley import *
T_ = np.arange(int((LEN + 1) * SR)) / SR
def curve(*p): return dB(np.interp(T_, p[0::2], p[1::2]))[:, None]
#           the small parts lifted a little, so that a phone's own speaker gives them, and the big ones held back
MUS = curve(0, 3.2, 1.2, 3.2, 1.9, 4.5, 5.3, 5, 10.4, 4.6, 12.3, 3.5, 13.7, 2.8, 13.9, 0, 14.9, .5, 15.6, 2.4, 21.4, 2.8, 22.5, 2.4, 23, 5, 24.6, 4.6, 25, 3.4, 27.1, 3.2, 27.6, 1.2, 30, 1.2, 31, 2.8, 32.3, 3.2, 35, 3, 39.5, 2.6, 40.9, 4.9,
            46.5, 4.4, 59, 4.1, 59.2, 5.3, 64.3, 5.3, 64.5, 3.5, 65.3, 3.6, 65.5, 5.8, 72.7, 5.8, 73, 4.6, 84.5, 5.3, 86.5, 3.3, 98.1, 3.3, 98.3, 5, 101.2, 5, 101.8, 2.9, 105.8, 2.9, 106, 2.6, 110.2, 2.6, 110.3, 0, 115.6, 0, 117, 1.7, 119.9, 1.7,
            120.9, 5.3, 131.6, 4.9, 132, 1.6, 136, 1.6, 136.3, 4.8, 142, 5.4, 142.2, 4.7, 149.5, 4.6, 149.9, 2, 152.9, 2, 153.2, 3.5, 156.5, 3.5, 156.8, 5, 163, 5)
NOI = curve(0, 9.5, 163, 9.5)
def limit(x, top=dB(-1.6), look=int(.004 * SR), rel=.09): # catches the peaks, four times oversampled so that none hides between samples
    from scipy.signal import resample_poly; from scipy.ndimage import minimum_filter1d, uniform_filter1d
    p = np.maximum(np.abs(resample_poly(x, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1), np.abs(x).max(1)); g = np.minimum(1, top / np.maximum(p, 1e-9)); g = minimum_filter1d(g, 2 * look + 1); y = 1.; k = 1 - np.exp(-1 / (rel * SR)); out = np.empty(len(g))
    for i in range(0, len(g), 16): q = g[i:i + 16].min(); y = q if q < y else y + (q - y) * k * 16; out[i:i + 16] = y
    return x * uniform_filter1d(out, look)[:, None]
def strips():
    tune, noise = Reel(), Reel()
    for f in PARTS:
        s = f(); [tune.lay(*x.out()) for x in s]
        if f is feet: [tune.lay(*x.out()) for x in rewound(s)]
    tune.lay(*session()); R.bit_generator.state = R0; [noise.lay(*s.out()) for s in noises()]; n = min(len(tune.x), len(T_)); return tune.x[:n], noise.x[:n]
def mix(a, b, target=-18.):
    n = len(a); x = nz.hp(a * MUS[:n] + b * NOI[:n], 32); k = int(LEN * SR); x *= dB(target - lufs(x[:k]))
    for _ in range(2): x = x * dB(target - lufs(limit(x)[:k]))
    y = limit(x)[:k].copy(); f = int(.05 * SR); y[-f:] *= np.linspace(1, 0, f)[:, None]; return y
def write(y, out): subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', *(['-c:a', 'pcm_s24le'] if out.endswith('.wav') else ['-c:a', 'libmp3lame', '-b:a', '160k', '-metadata', 'title=Where you put the ball']), out], input=y.astype('<f4').tobytes(), check=True)
if __name__ == '__main__':
    y = mix(*strips()); out = os.path.join(HERE, '..', '..', 'where-you-put-the-ball', 'tune.mp3') if len(sys.argv) < 2 else sys.argv[1]; write(y, out); print(out, round(lufs(y), 1), 'LUFS, peak', round(20 * np.log10(np.abs(y).max()), 2), 'dB')
