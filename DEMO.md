# The demo, about 65 seconds, on a phone screen

`node scripts/film.mjs /tmp/take.mkv` films this on the Sprite in one real-time take. It uses the real page, the page's own sound and the live model. Nothing is cut or sped up. The clay fingerprint on each tap is added by that script, so visitors never see it.

| Time | Tap | What it shows |
|---|---|---|
| 0:00 | Nothing. Four seconds of silence | The look, and one sentence on what Flo does |
| 0:04 | **Return a sample gift** | The bell, alone. Then one kazoo |
| 0:06 | | The receipt, then the return date with the policy it came from |
| 0:10 | | The "Filed in Box" stamp, once Box confirms. A second tune joins, then a third |
| 0:14 | **Groan** | The joke, with the AI model's runner-up under it |
| 0:21 | | The thank-you note the model just wrote |
| 0:26 | **Uncle Gary** | The siren. He lives with Aunt Linda, who gave it to you |
| 0:32 | **Honk**, **Skip ad**, **Speak to manager** | Fake buttons, right under the return |
| 0:42 | **Undo Christmas** | The whole mall turns over |
| 0:46 | Two sweaters | 150 clay things, 150 jokes |
| 0:54 | **Free snow**, **Refund my childhood** | All eight tunes at once |
| 0:59 | **Mute** | A sock, no colour, dead silence |

## Watch out for
- **Every take is different.** The model writes a new note each time, and "days left" changes daily.
- **The free model may be busy, or out for the day.** Check it first with a desk that has `STANDIN=box`, so a dud take doesn't leave files in the real Box. The free models share a daily limit that starts over at 00:00 UTC. We hit it on Dec 27 after about 26 calls of our own.
- **`scripts/listen.py` checks the sound.** It fails a take that's silent, clipped, or where you can't pick out the bell, the first tune or the horn.

**Two films, both in `demo/`, which git ignores.** `merry-returnmas-draft.mp4` was filmed on Dec 26, before Box was connected, so it shows the shoebox. `merry-returnmas-box.mp4` was filmed on Dec 27 and shows the real "Filed in Box" stamp. Each new take leaves two files in the real Box for good.
