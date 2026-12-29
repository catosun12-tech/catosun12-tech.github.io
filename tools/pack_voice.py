# spoken lines into one file, with mouth shapes; the clips are made outside the game folder
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
sys.path.insert(0, 'tools')
from lines import L
os.makedirs('out/voice_mp3', exist_ok=True)
keys = [(f'{w}_{c}_{j}', t) for w in L for c in L[w] for j, t in enumerate(L[w][c])]
def enc(k):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'out/voice/{k}.wav', '-ac', '1', '-b:a', '48k', f'out/voice_mp3/{k}.mp3'], check=True)
with ThreadPoolExecutor(3) as p: list(p.map(lambda x: enc(x[0]), keys))
blob = b''; idx = {}
for k, t in keys:
    d = open(f'out/voice_mp3/{k}.mp3', 'rb').read(); a, sr = sf.read(f'out/voice/{k}.wav'); h = sr // 25; lip = []
    for i in range(0, len(a) - h, h):
        s = a[i:i + h]; e = np.sqrt((s ** 2).mean()); S = np.abs(np.fft.rfft(s * np.hanning(h))) ** 2; f = np.fft.rfftfreq(h, 1 / sr); tot = S.sum() + 1e-9
        hi = S[f > 3000].sum() / tot; lo = S[f < 520].sum() / tot; o = min(1, e * 5.5)
        lip += [int(9 * o * (1 - hi)), int(9 * o * lo), int(9 * o * hi)]
    idx[k] = dict(o=len(blob), n=len(d), t=t, l=''.join(map(str, [min(9, x) for x in lip]))); blob += d
open('game/audio/voices.bin', 'wb').write(blob); json.dump(idx, open('game/audio/voices.json', 'w'), separators=(',', ':')); print(len(idx), 'lines', len(blob))
