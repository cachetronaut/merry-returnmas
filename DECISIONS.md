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
