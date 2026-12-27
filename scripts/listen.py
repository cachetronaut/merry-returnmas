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
t = at('sample gift') + .02; own = sum(power(t, f) for f in (2093, 4190, 5580)); every = power(t, R / 4, wide=1)
show(own / every > .3, 'the bell', f'its three notes hold {100 * own / every:.0f}% of the sound as it rings')
t = at('Honk'); up = [10 * np.log10(power(t + .35, f, .5) / power(t - .7, f, .5)) for f in (183, 231, 274, 327)]
show(np.mean(up) > 8, 'a fake button (Honk)', f'its four horns rise {np.mean(up):.0f} dB over the band')
# Jingle Bells on kazoo, from the first tap to the first fake button, with everyone else going too. At each beat, which of 13 pitches is strongest?
# The same notes in a scrambled order get the same number of tries, so luck shows up as luck.
tune = [(4, 1), (4, 1), (4, 2), (4, 1), (4, 1), (4, 2), (4, 1), (7, 1), (0, 1.5), (2, .5), (4, 4), (5, 1), (5, 1), (5, 1.5), (5, .5), (5, 1), (4, 1), (4, 1), (4, .5), (4, .5), (4, 1), (2, 1), (2, 1), (4, 1), (2, 2), (7, 2)]
lo, hi = at('sample gift') + .8, at('Honk') - .3; kazoo = lambda k: 523 * .985 * 2 ** (k / 12)
top = np.array([np.argmax([sum(power(s, h * kazoo(k), .14, .02) for h in (1, 2, 3)) for k in range(-2, 11)]) - 2 for s in np.arange(lo, hi, .01)])
def score(notes):
    best = alone = 0
    for start in np.arange(at('sample gift') + .6, at('sample gift') + 1.6, .02):
        s, got = start, []
        while s < hi:
            for n, (_, b) in zip(notes, tune):
                i = round((s + .05 - lo) * 100); s += b * .3
                if 0 <= i < len(top): got.append(top[i] == n)
            s += 1.2
        if np.mean(got) > best: best, alone = np.mean(got), np.mean(got[:13])  # 13 beats is about when the others arrive
    return best, alone
notes = [n for n, _ in tune]; rnd = np.random.default_rng(1); luck = [score(rnd.permutation(notes))[0] for _ in range(40)]; real, alone = score(notes)
show(real > max(luck), 'a jingle (Jingle Bells, kazoo)', f'right note on top at {real * 100:.0f}% of {len(top) // 38} or so beats, {alone * 100:.0f}% before the others join. Scrambled 40 ways: {np.mean(luck) * 100:.0f}% on average, {max(luck) * 100:.0f}% at best')
end = x[int((at('Mute') + .4) * R):int((at('end') - .2) * R)]
show(rms(end) < -80, 'Mute', f'{rms(end):.0f} dB afterwards')
sys.exit(not ok)
