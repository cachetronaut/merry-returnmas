# Merry Returnmas

A Christmas returns desk in North Pole, Florida, staffed by Flo Mingo, a flamingo in an ugly sweater. Built for Fly.io's Hack-mas, from scratch, starting December 26, 2026.

[![The desk: Flo the clay flamingo in a Santa hat and a reindeer sweater, with a melting snowman and a sunburnt Santa](demo/poster.jpg)](demo/merry-returnmas-box.mp4?raw=true)

**[Watch the video](demo/merry-returnmas-box.mp4?raw=true)** (63 seconds, a 10 MB download, turn the sound on). It's one real-time take of the real page, with the live model and a real upload to Box. The desk itself runs on a private Sprite, so to try it, run it yourself.

Show Flo a gift you don't want. She:

- **finds the return deadline**, from the policy printed on the receipt or from the store's own policy page, with the link. If neither says, she tells you she doesn't know. She never guesses.
- **files the receipt** and only stamps it once the file is confirmed.
- **writes the thank-you note anyway**, and never lets the return slip.
- **remembers who gave you what**, and sets off a siren if you try to regift it to them, their household, or somebody who gave you nearly the same thing.
- **tells a terrible dad joke** about that exact item. Every time. No repeats.

Below the desk is a strip mall of 150 clay models, each with its own joke, and 24 buttons that wear a "fake!" tag and do nothing useful. Eight carols can play at once. There is a Mute button.

## How it runs on a Sprite

One small Node server on one Fly Sprite. No packages, no build step. It runs as a Sprite service, sleeps when nobody's there and wakes on a visit. Desks, receipts and the spending book are files on the Sprite's own disk. Each visitor gets a private desk that wipes itself after a day. The clay was rendered on the same Sprite, with Blender on its CPUs.

## Connectors

Two are in use, both through Fly's gateway, so there's no key on the Sprite.

**OpenRouter.** For the built-in sample gifts, a free AI model writes the thank-you note and tries to out-joke Flo. Code checks both. Flo's own jokes go first, and the model's best try is printed as the runner-up. Fly lets her make one kind of call, a chat request. If the model is busy, Flo does it all herself and says so.

**Box.** Flo files the receipt and a small file of its details in a folder she made. The "Filed in Box" stamp only comes down once Box sends back a file number and a fingerprint that matches what she sent. Fly lets her make a folder and add a file. It refuses everything else, so she can't list, open, search or delete anything in that account, her own files included.

**Your own gifts never go to an AI model.** Free models train on what they're sent, so Flo handles yours with plain rules and her own joke book. She can't read photos that way, so she asks you to type what it is.

Pinecone and Deepgram have live code behind their own switches, but aren't connected. Practice versions fill in, and that code has only been run against a pretend gateway. The bottom of the page always says what's real.

The model proposes, code decides. The model never sets a date, files anything or approves a regift. Both connectors are limited to Sprites whose names start with `hackmas`, and the spending limit is in code.

## Run it

Needs Node 22 or newer.

```
npm start          # http://127.0.0.1:8080, with practice versions of every service
npm run prove      # drives a real server through everything above; the page checks need Google Chrome on a Mac
```

`DECISIONS.md` has the calls made along the way, and why. `DESIGN.md` is the plan it was built from, `CONNECTORS.md` covers the four services, and `DEMO.md` is the shot list.

## Licence and credits

- Our code, clay and jokes: MIT, in `LICENSE`. The fonts keep their own licence.
- Fonts: Gluten and Comic Neue, SIL Open Font License 1.1, text in `public/fonts/OFL.txt`.
- Music: eight public domain tunes, played by code in the browser. No recordings or samples.
- Clay models, drawings, sound effects and jokes were made for this project with AI help. The code was written with Claude Code.
- Five real stores are named only to quote and link their public return policies. They have nothing to do with this. Every other shop, and everybody in the family, is invented.
