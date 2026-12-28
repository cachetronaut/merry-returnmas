# Decisions

Calls I made while building, and why. Newest stage last. "I" is Claude Code, which wrote the code.

## Stage 1 (Dec 26, 2026): the whole return on this Mac

- **Node with no packages at all.** Server, storage and proof script use only what Node ships with. Nothing to install on a full disk, nothing to rebuild on the Sprite.
- **One switch (four since stage 5).** `CONNECTORS=standin` or `live`, in `lib/connectors/index.mjs`. `live` refuses to start until stage 2 builds it, so it can't quietly pretend.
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

## Stage 4 (Dec 26, 2026): fake buttons, noise and jokes

- **Three fake buttons under the desk, then three under each shop.** That makes 24, and there's always one near your thumb. They wear a white "fake!" tag and never the yellow one.
- **Fake buttons can't do anything.** Their file never talks to the desk or the internet. They draw on a layer you can click through, and "Undo Christmas" only spins the shops, never the desk.
- **Flo comments on fake buttons only when no return is running**, so they can't talk over a deadline.
- **Every shelf item can be tapped.** I added this. A joke for each of 150 things needed somewhere to be told, so tapping one prints a slip. If somebody returns the same thing for real, the same joke is in her pile.
- **One yellow tag per shop sign, "these all work!"** A tag on each of 150 items hid the clay.
- **The noise piles up on purpose.** Each fake button lets one more tune in, up to eight. They leave after 25 quiet seconds. There is a ceiling of about 600 sounds at once, so phones don't choke.
- **Eight tunes, all public domain, all played by code.** For The Twelve Days I used only the first-day verse and left out the "five golden rings" flourish, which was added in 1909. Nothing is recorded or sampled.
- **I rewrote 7 of the older jokes** that were only fine.
- **A bug from stage 3, found and fixed.** An approved regift showed an error instead of Flo's yes, because the picture it asked for had been renamed. The proof now presses that button on a real page.
- **The proof now opens a real page** in the Chrome already on this Mac. The Sprite has no Chrome, so for the Sprite I run it from here through a private tunnel.
- **Review 2 (GPT-6.3 Astra, design and use only): "Ship it. Keep the excess."** Three findings, all taken. A fake button's answer now shows on top of whatever the last one left on screen. HOOOOONK fits on its clay. The bell, siren and alarm clock got better jokes, which is to say worse ones.

## Stage 5 (Dec 26, 2026, evening): the live code

- **Four switches, no master switch.** Each service is live when its connector is in the Sprite's own list, and a stand-in otherwise. `CONNECTORS=standin` still holds everything back.
- **Box and Pinecone have no understudy once they're live.** If Box doesn't confirm, it isn't filed. If the gift memory can't be checked, the answer to a regift is no. The model and the voice do have understudies, and Flo says when one stepped in.
- **Flo can't read Box at all.** Box sends back a fingerprint of what it stored, and she compares it with what she sent. So there's no need to allow reading, and the gateway will be told to refuse it. If the folder name she wants is taken, she leaves that folder alone and makes a new one with the next number.
- **Fly's Box connector doesn't pass on deletions.** The page now says that anything filed in the real Box stays there, and warns people before they add their own receipt.
- **The model copies, code decides.** It copies the printed date and policy. Code turns them into a deadline. Anything it claims was typed has to be in what was typed.
- **Claude Haiku 5.5, through OpenRouter.** It reads photos and PDFs at $0.10 per million tokens in and $0.50 out. My estimate is about a tenth of a cent per return. That's not measured, because there's no credit to measure it with.
- **Ten cents in all, then $1 a day.** Money is set aside before each call and corrected after. `MODEL_TOTAL_USD=off` lifts the ten cents.
- **Managed OpenRouter worked on the third try**, after two 502s. Its limit is $0 until somebody buys credit: "This connection's prepaid OpenRouter credits are exhausted."
- **Free models get through that $0 limit, but they train on what they're sent**, so the desk doesn't use them. I used one with an invented sample to prove a real return: the reading and the note came from the model, for $0. The joke came from Flo's own book, which beat the model's. Photo reading worked once, then the free models were too busy.
- **The proof has a third part** that runs the live code against a pretend gateway. It proves our side only. Box, Pinecone and Deepgram haven't been tried for real.
- **What it caught:** a line starting with "from Marcus" was read as the gift, and a connector appearing mid-check sent her to the wrong memory. Rereading the code found a third: a gift the memory had missed could be approved for a regift.
- **Deploys now really restart the desk.** Registering the service again wasn't enough when nothing about it had changed.

## Stage 6 (Dec 26, 2026, night): an entry that stands on what's connected

- **The model works for the samples, for $0.** A free model writes the note and tries out jokes for the invented sample gifts, in one call per return. OpenRouter limits free calls per day. When they run out, Flo does it all herself and says so.
- **A visitor's gift never reaches a model.** The check comes before anything is built or sent. That covers the item, the photo, how they write, and names they've added, even if those would have come up in a later sample.
- **Flo's jokes go first.** I let the model say when its joke beat hers. It claimed "It really stuck out its neck" beats "I guess it didn't fit the bill". So now hers win while she has any about that item. The model's best try is the runner-up, and it takes over once hers run out. Its jokes have to name the item and end on the double meaning.
- **No licence for our own code yet.** Stage 9 adds one.
- **What the private Sprite did, Dec 26, late.** Ten sample returns in a row: ten had the live free model write the note, none fell back, 2.3 to 3.5 seconds each. All ten jokes were Flo's own. After that, a typed gift and a gift with a photo: the count of model calls stayed at 10. OpenRouter says $0 used.

## Stage 7 (Dec 26, 2026, late): the draft film

- **"Practice Box" is now a shoebox.** Until Box is connected, receipts go in "the shoebox under the counter". That's a real folder on the Sprite's disk. Flo reads each file back before she stamps it. The bottom of the page says it isn't Box.
- **Nothing goes in the real Box yet.** The Box switch stays off until it's clear who can open the folder.
- **Mute puts a sock in Flo's beak.** The clay freezes and the colour goes for a few seconds. The sock stays until you unmute.
- **Fake buttons moved above each shop.** They were under it, which meant a long scroll past every shelf.
- **The siren sits inside its own warning.** It used to cover the names.
- **The bell rings alone, then one kazoo, then the rest.** They all started at once, and I measured it: you couldn't pick out the bell or the tune.
- **Four extra clay pieces**, a shoebox, a sock, a fingerprint and Flo's wing with a pencil, are part of the page and aren't counted in the 150.
- **Installed on the Sprite for filming:** Chrome from Google, and ffmpeg, Xvfb, PulseAudio and an emoji font from Ubuntu. Nothing new on the Mac.
- **The draft film isn't in git.** The final one is, since stage 9.
- **One Astra review of the film.** It said yes to both questions: ugly on purpose, and clear within ten seconds. It asked for three things, and all three are in: an opening line about the receipt, not the toaster, Flo's wing over the note, and lumpier countdown cards. It judged still frames and didn't hear the sound.

## Stage 8 (Dec 27, 2026): the real Box

- **Box is connected, and it was limited before anything was filed.** The Sprite may make a folder and add files. Listing, reading, searching and account details all came back refused.
- **Flo files in a folder she made.** She leaves every other folder alone.
- **The first try failed, and she said so.** I'd guessed at the upload address. Fly answers a wrong one with "not supported", not "not found", so she never got to the right one. Now there's one address, the one in Fly's own example. The second try filed the sample photo and its details, and Box's fingerprint matched both.
- **Live is now opt-in.** Only `CONNECTORS=auto` goes live, and only the Sprite's service sets it, so a test can't write to the real Box by accident.
- **The film with the real stamp took one live take.** The whole thing was rehearsed first against a pretend Box. The live take then waited for the free model's daily limit to start over, because a film without the live model isn't the same film. It added two files to the real Box.
- **The stamp shows Box's number for that one receipt.** Nothing else about the account is on screen. The number leads to a sign-in page for anybody else.

## Stage 9 (Dec 28, 2026): going public

- **MIT for our own code, clay and jokes.** The fonts keep the SIL Open Font License.
- **The film is in the repo**, so it can be watched without the desk. The Sprite stays private.
- **Private notes were taken out of the history first.** Account details and a private to-do list are gone from the older commits. `CONNECTORS.md` had the most of them, so it only appears from here on.
