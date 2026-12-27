"""Listens to a take from film.mjs: is it silent, is it squashed, and can you pick out the bell, a jingle and a fake button?
   python listen.py take.wav take.mkv.json        (wav: 48 kHz mono)
"""
import json
import sys
import wave

import numpy as np

w = wave.open(sys.argv[1]); R = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768
marks = {m['what']: m['at'] for m in json.load(open(sys.argv[2]))['marks']}
rms = lambda a: 20 * np.log10(np.sqrt(np.mean(a * a)) + 1e-9)
loud = np.flatnonzero(np.abs(x) > .003)
late = marks['sample gift'] - loud[0] / R  # the film starts a moment after the clock does; the first ding tells us how long
at = lambda name: marks[name] - late


def power(t, f, d=.25, wide=.012):
    a = x[int(t * R):int((t + d) * R)]
    s = np.abs(np.fft.rfft(a * np.hanning(len(a)), R)) ** 2; q = np.fft.rfftfreq(R, 1 / R)[:len(s)]
    return s[(q > f * (1 - wide)) & (q < f * (1 + wide))].sum() + 1e-9


ok = True
def show(good, what, how):
    global ok; ok &= bool(good); print('ok  ' if good else 'FAIL', what, '|', how)


body = x[loud[0]:int(at('Mute') * R)]
quiet = np.mean([rms(body[i:i + R // 2]) < -45 for i in range(0, len(body) - R // 2, R // 2)])
show(quiet < .05, 'not silent', f'{rms(body):.1f} dB on average, {quiet * 100:.0f}% of half-seconds near silent')
flat = np.mean((np.abs(x[1:]) > .98) & (np.abs(np.diff(x)) < 1e-4)); peak = np.abs(x).max()
show(peak < .99 and flat == 0, 'not clipped', f'highest peak {20 * np.log10(peak):.1f} dB, {flat * 100:.3f}% flat tops, peaks {20 * np.log10(peak) - rms(body):.0f} dB over the average')
t = at('sample gift'); own = sum(power(t + .02, f) for f in (2093, 4190, 5580)); rest = power(t + .02, 1000, wide=.99)
show(own / rest > .3, 'the bell', f'its three notes hold {100 * own / rest:.0f}% of the sound as it rings')
t = at('Honk'); up = [10 * np.log10(power(t + .35, f, .5) / power(t - .7, f, .5)) for f in (183, 231, 274, 327)]
show(np.mean(up) > 8, 'a fake button (Honk)', f'its four horns rise {np.mean(up):.0f} dB over the band')
# Jingle Bells on kazoo: at each note, is the tune's own pitch the strongest of the 13 around it?
tune = [(4, 1), (4, 1), (4, 2), (4, 1), (4, 1), (4, 2), (4, 1), (7, 1), (0, 1.5), (2, .5), (4, 4), (5, 1), (5, 1), (5, 1.5), (5, .5), (5, 1), (4, 1), (4, 1), (4, .5), (4, .5), (4, 1), (2, 1), (2, 1), (4, 1), (2, 2), (7, 2)]
# Flo talks over it and the band ducks for her, so this counts the stretch with the note on screen, when nobody's talking.
best = 0
for start in np.arange(at('sample gift') + .6, at('sample gift') + 1.6, .03):
    s, hits, beats = start, 0, 0
    for n, b in tune * 6:
        if not at('note') + .3 < s < at('Uncle Gary') - .3:
            s += b * .3; beats += 1; s += 1.2 * (beats % len(tune) == 0); continue
        beats += 1; hits += 1j
        p = [power(s + .04, 523 * .985 * 2 ** (k / 12), min(.25, b * .3), .02) + power(s + .04, 1046 * .985 * 2 ** (k / 12), min(.25, b * .3), .02) for k in range(-2, 11)]
        hits += np.argmax(p) - 2 == n; s += b * .3; s += 1.2 * (beats % len(tune) == 0)
    best = max(best, hits.real / max(1, hits.imag))
show(best > .4, 'a jingle (Jingle Bells, kazoo)', f'its note is the strongest at {best * 100:.0f}% of its beats, with chance at 8%')
end = x[int((at('Mute') + .4) * R):int((at('end') - .2) * R)]
show(rms(end) < -80, 'Mute', f'{rms(end):.0f} dB afterwards')
sys.exit(not ok)
