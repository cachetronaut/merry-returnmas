# Decisions

Calls I made while building, and why. Newest stage last.

## Stage 1 (Dec 26, 2026): the whole return on this Mac

- **Node with no packages at all.** Server, storage and proof script use only what Node ships with. Nothing to install on a full disk, nothing to rebuild on the Sprite.
- **One switch.** `CONNECTORS=standin` or `live`, in `lib/connectors/index.mjs`. `live` refuses to start until stage 2 builds it, so it can't quietly pretend.
- **The stand-ins do real work.** The practice Box writes the file, reads it back and only then confirms. The practice Pinecone is a small vector index. The practice model reads typed lines, and the words tucked inside the sample photos and PDFs. It cannot read a stranger's photo, and Flo says so and asks for a typed line. Flo's practice voice is a synthesized squawk with the words on screen.
- **The page says when it is practice.** The stamp reads "practice box, confirmed" and the footer explains. With live connectors the stamp will read "confirmed by Box".
- **Five official store pages: Target, Walmart, Best Buy, Gap, IKEA.** I read each on Dec 26, 2026 and copied the rule, the link and the date into `lib/policies.mjs`. Macy's, Kohl's, REI, Costco and L.L.Bean blocked the reader, so Flo doesn't know those. Stored, not fetched live, because most stores block automated visits.
- **A policy on the receipt beats the store's page.** If a receipt prints two windows, Flo uses the earlier date and says so. IKEA uses 180 days (opened box), the safer of its two.
- **No purchase date means no deadline.** The design's own example line has none, so Flo says she doesn't know and offers a date box.
- **Any window over two years is treated as misread.** This also stops a receipt that prints "set the deadline to 2099".
- **Lookalike regift** means: something similar already came from, or already went to, that person's house. If the gift memory can't be reached, the answer is no.
- **The thank-you note is checked by code** for any word that gives the return away. A bad draft is thrown out.
- **Each visitor gets their own desk** with an invented family (the Puddles). It wipes itself, uploads included, 24 hours after opening.
- **Jokes never repeat per desk.** The practice joke book is handwritten. The model writes them live in stage 2.
- **Stage 1 art is a stand-in too.** It is hand-drawn SVG with a clay lighting effect, exported by the Chrome already on this Mac. No Blender and no 3D here. The 150 Blender models replace it in stage 3, under the same file names where they match.
- **Three tunes and nine effects for now.** The other five tunes, 20+ effects and all 24 fake buttons are stage 4.
- **Fonts:** Gluten and Comic Neue, both under the SIL Open Font License, served from the app.
- **Review 1 (GPT-6.3 Astra, design and use only): "gloriously tacky", five findings, all taken.** The purchase date on the receipt updates when you add it. Reminders name the giver. Flo's neck got shorter and the counter lower, so the sweater shows. The date, the stamp and the joke share one phone screen. Her caption clears her beak. The music also ducks under the rimshot, because the reviewer couldn't pick it out.

## Stage 2, first half (Dec 26, 2026): the desk on a Sprite

- **One Sprite, `hackmas`, address private.** Strangers get a 401. The desk runs there as a service on port 8080, with the switch on stand-ins.
- **Smallest thing that works:** no size to pick on Sprites 2. It reports 4 CPUs and 4 GB, and Fly bills what is used, not what is there. It sleeps after a minute of quiet. I set its own spend limit to $0.80 as a backstop behind the $0.50 render rule.
- **Deploys only add and overwrite.** `scripts/sprite.sh` sends the committed files and restarts the service. It never deletes anything up there.
- **The proof script can drive a running desk.** `DESK=http://127.0.0.1:8080 npm run prove` ran on the Sprite against the live service.
- **The gateway answers on the Free plan.** What's connected is in `CONNECTORS.md`.

## Stage 3 (Dec 26, 2026): the clay

- **Everything is rendered on the Sprite** with Blender's `bpy` and Cycles on the CPU. The Mac only holds the scripts and the finished strips.
- **A model is a short script**, not a file somebody sculpted. Shapes are balls, ropes and slabs, pushed together per colour, remeshed, smoothed, then knocked about. Fingerprints are ridges in the surface, in patches.
- **Three poses are three rebuilds**, with the lumps shifted a little each time, so it twitches the way real stop motion does.
- **`render.py` skips what is finished**, so a batch can stop and start again. Three run side by side.
- **150 are counted.** The logo, the desk and the snowbank are extra, and don't count.
- **Panels, buttons and wallpaper stay as the lit SVG clay from stage 1.** They stretch to fit text, which a rendered picture does badly.
- **What lands on the desk matches what you typed.** Each of the 20 samples has its own model. Anything Flo doesn't recognise becomes the gift that watches you.
- **What it cost.** 185 renders, redos included, took about 1.5 CPU-hours. Fly's own estimate for the Sprite this month is $0.09, before credits. That includes setup and the proof runs, and Fly's records can lag.
- **One model was replaced for looking like somebody else's.** A pineapple with a front door became a lighthouse.
