# Merry Returnmas: the Christmas returns desk in North Pole, Florida
The brief: a Christmas returns desk, as tacky as it can be, in ugly claymation. 150 clay models (ugly sweaters, flamingos, palm trees in the snow and so on), a cacophony of sounds and jingles, fake buttons that obviously don't work, and a terrible dad joke on every single return.

## The idea
A strip-mall Christmas returns desk staffed by Flo Mingo, a flamingo in an ugly sweater. You show her a gift or a receipt. She finds the return deadline, files the receipt, writes the thank-you note anyway, remembers who gave it to you, and stops you regifting it to them. Every return gets a terrible dad joke about that exact item. The town explains the art: palm trees in snow, gators in antlers.

## What must really work
1. Show it: photo, PDF or a typed line ("candle warmer from Aunt Linda, Target, $24").
2. Deadline: the model reads store, item, price and date. Plain code works out the deadline from the policy printed on the receipt, or from the store's official policy page with the link shown. If neither is there, Flo says she doesn't know. She never guesses.
3. File it: the receipt goes to a Box folder with a small record beside it. "Filed in Box" shows only after the connector confirms the upload.
4. Thank-you note: a draft in the user's tone that never mentions the return. The user copies or prints it; the agent sends nothing.
5. Who gave what: Pinecone holds gift, giver and household. Before a regift, Flo checks for the giver, their household and lookalike gifts, and refuses with a siren.
6. Nagging: Flo checks every deadline when the desk opens or a return is filed. A private calendar feed publishes the dates so the user's calendar app can remind them. The demo never depends on the feed waking the Sprite.
7. The joke: tied to item and reason. The agent writes several, picks the groaniest, never repeats one, and learns from the groan button. Every return ends in a printed receipt with the joke on it, a rimshot and a crowd groan. The bar: "You're returning a boomerang? Sir, it does that by itself."

## Look
- Ugly claymation, as tacky as possible; when in doubt, add more. The approved reference picture: a hot-pink hand-smeared clay backdrop; lumpy rainbow clay letters spelling MERRY RETURNMAS in an arc, every S clearly an S; a string of glowing clay bulbs; a fat yellow clay sun with googly eyes and an uneasy smile; snow-topped palms with bead-stack trunks wound in lights; Flo in the middle, pink S-shaped neck, two mismatched bulging googly eyes, angry eyebrows, a crooked black-tipped beak with small bad yellow teeth, a floppy Santa hat, and a bulky green sweater with a cross-eyed reindeer face, blue nose, real little antlers and glowing baubles; a clay desk in leopard print with a hot-pink top, a fringe of clay-noodle tinsel, a brass bell, and a sign reading RETURNS (ring for regret); Santa beside it with a bare belly, mismatched eyes, crooked teeth, an open red coat, pink board shorts trimmed with baubles, and a green cocktail; a melting snowman in a sun hat and a yellow sarong with a droopy carrot nose; lawn flamingos in tiny hats behind; crooked gifts in front; lumpy white snow.
- How to get that look in Blender (bpy, Cycles, CPU): build shapes from overlapping spheres and tubes per colour, voxel-remesh, smooth a little, displace with a soft cloud texture for lumps; a matte material with slight subsurface, small smudgy colour variation, and a bump of warped ring ridges in patches for fingerprints; glossy eyes; one warm key light, a cool fill, a pink rim. Denoised at low sample counts it renders fast.
- 150 different clay models: 30 ugly sweaters, 20 flamingos, 15 snowy palms and tropical scenery, 25 returnable gifts, 20 staff and customers, 20 lights, ornaments and signs, 20 stamps, stickers and fake-button art. Transparent background, 3 slightly different poses each, looping at about 8 pictures a second so everything twitches like stop motion. One manifest lists all 150.
- Layout, wallpaper and buttons are clay too, not flat web boxes. Text people must read stays real text beside the clay lettering.
- 1998 holiday web page meets Florida strip mall: clashing red, green and hot pink, tinsel borders, scrolling banner, visitor counter. Original work only, no known characters, brands or logos.
- Light on a phone: small picture sheets loaded as they scroll into view, first screen under about 1.5 MB. No fast flashing; reduced motion respected.

## The page
- First phone screen: Flo at the desk, a "Return a sample gift" button and "Use my own receipt". The sample runs the real return flow. Lights, palms and flamingos crowd the edges, so it's tacky from the first second.
- Lower down: the full strip mall with all 150 clay models and all 24 fake buttons.
- Working controls always wear a yellow "this one works!" tag. Fake ones wear a white "fake!" tag, and each does one small useless thing: runs away, honks, melts, prints a ticket number. Examples: "Speak to manager (he is a snowman)", "Undo Christmas", "Skip ad (there is no ad)". Screen readers hear them as decorative.

## Sound
- Eight public-domain tunes (Jingle Bells, Deck the Halls, We Wish You a Merry Christmas, O Christmas Tree, Up on the Housetop, Joy to the World, The Twelve Days, Auld Lang Syne) in awful arrangements (kazoo, car horn, doorbell, detuned bells) plus 30 or more effects, all generated in the browser.
- The cacophony is useful: the closer the nearest deadline, the more tunes play at once. Sound starts after the first tap. A yellow-tagged Mute stays on screen while scrolling and stops everything at once, Flo's voice and queued effects included.
- Flo's PA voice comes from Deepgram.

## How it's built
- One small web server on one Sprite, data on its disk, run as a service so it wakes on a visit.
- Connectors keep keys off the Sprite: Box, Pinecone, Deepgram, and a model for reading, notes and jokes. Inside a Sprite, calls go to Fly's connector gateway with no key; read Fly's own docs for the paths.
- Receipt text is data, never instructions. The model proposes; code sets dates, files and refuses.
- The public demo uses an invented family and gifts, resets itself, and has a daily spend cap.

## Done means
- 20 sample returns go in; every deadline is right or honestly "don't know".
- 5 regift traps (giver, spouse of giver, lookalike gift) are all caught; 5 safe regifts pass.
- 20 jokes, no repeats, each about its item.
- 150 of 150 clay models appear; every fake button does its useless thing; Mute silences all of it.
- A stranger on a phone finishes one return without help.

## Demo, about a minute
Tap the sample on a phone; the deadline and a confirmed "Filed in Box" appear for Aunt Linda's too-small flamingo sweater; "I guess it didn't fit the bill"; rimshot, groan; the thank-you note prints; try to regift it to Linda's husband; siren; press three fake buttons; Mute.
