// Flo's joke book while the model is away. Written by hand, during Hack-mas, in poor judgment.
// groan is how bad each one is out of 10. The desk picks the worst it hasn't used.
const j = (groan, style, text, when) => ({ groan, style, text, when });

export const BANK = [
  { match: /flamingo.*sweater|sweater.*flamingo/i, jokes: [
    j(9.9, 'pun', "I guess it didn't fit the bill.", 'small'),
    j(9.2, 'pun', "Too small? That's shrimp for you. Flamingos are what they eat.", 'small'),
    j(9.0, 'roast', "You want to return a flamingo sweater to a flamingo? You haven't got a leg to stand on. I've got one."),
    j(8.3, 'literal', "Got your head stuck in the neck hole? On a flamingo sweater, the neck hole is four feet long."),
  ] },
  { match: /candle warmer|wax/i, jokes: [
    j(9.8, 'pun', "You're returning a candle warmer? That's cold."),
    j(9.0, 'pun', "You already have one? Well, isn't that just wicked. Wick-ed. I'll wait.", 'duplicate'),
    j(8.6, 'literal', "It's a warmer for candles. You know what else warms candles? Being a candle."),
    j(8.2, 'roast', "Returning a candle warmer in Florida. Sir, this is a parking lot. The parking lot is a candle warmer."),
  ] },
  { match: /boomerang/i, jokes: [
    j(10, 'literal', "You're returning a boomerang? Sir, it does that by itself."),
    j(9.1, 'literal', "I'll take the boomerang back. I took it back yesterday too. And Tuesday."),
    j(8.8, 'pun', "I had a boomerang joke for this. Give it a second, it'll come back to me."),
    j(8.4, 'roast', "It keeps coming back? So do you, hon."),
  ] },
  { match: /karaoke|microphone/i, jokes: [
    j(9.6, 'pun', "You're returning the karaoke microphone? Then you'll have to face the music without it."),
    j(9.1, 'pun', "Karaoke microphone too loud? Sounds like somebody couldn't handel it. Handel. He's a composer.", 'taste'),
    j(8.7, 'roast', "No more karaoke? Your neighbors sent a fruit basket. To me."),
  ] },
  { match: /air fryer/i, jokes: [
    j(9.5, 'pun', "Returning an air fryer? Careful, hon. You're on thin crisp."),
    j(9.3, 'literal', "It takes up the whole counter? Then this is what we call a counter offer.", 'big'),
    j(8.9, 'literal', "An air fryer. Somebody sold you a box of hot air, and I give mine away free."),
  ] },
  { match: /jeans/i, jokes: [
    j(9.7, 'pun', "You're always returning jeans. It's hereditary. It's in your jeans."),
    j(9.4, 'pun', "Jeans too big? What a waist.", 'big'),
    j(9.1, 'pun', "Jeans too small? I'd let it out, but denim I'd have to charge you.", 'small'),
  ] },
  { match: /book(shelf|case)|shelf/i, jokes: [
    j(9.6, 'pun', "You're returning a bookshelf? I can't support that."),
    j(9.3, 'pun', "Don't feel bad you couldn't build the bookshelf. We don't shelf-shame here."),
    j(9.0, 'literal', "It's missing a screw? So is the fella who drew the instructions.", 'missing'),
  ] },
  { match: /headphones|earbuds/i, jokes: [
    j(9.6, 'pun', "You're returning headphones? Go on. I'm all ears. That's two I can see, and one's a feather."),
    j(9.4, 'literal', "The headphones cancel noise? Wonderful. So the sale's cancelled too."),
    j(9.0, 'roast', "I asked why you're returning the headphones three times. So they work."),
  ] },
  { match: /inflatable.*palm|palm.*inflatable|palm tree/i, jokes: [
    j(9.8, 'pun', "The inflatable palm tree leaks? Well, that's a letdown.", 'broken'),
    j(9.4, 'pun', "You paid full price for an inflatable palm tree? Hon, that price was inflated."),
    j(9.1, 'pun', "With fronds like this inflatable palm, who needs anemones."),
  ] },
  { match: /lobster/i, jokes: [
    j(9.7, 'pun', "You're returning a singing lobster? That's shellfish."),
    j(9.5, 'pun', "Of course the lobster's off key. It only knows the high C's.", 'taste'),
    j(9.0, 'pun', "The singing lobster and I have a lot in common. We're both in hot water by dinner."),
  ] },
  { match: /fruitcake/i, jokes: [
    j(9.8, 'roast', "You're returning a fruitcake? So did the last nine people. Same fruitcake."),
    j(9.2, 'pun', "Returning a fruitcake is nuts. And cherries. And something green."),
    j(9.0, 'literal', "All sales are final, hon. So is this fruitcake. It will outlive us both."),
  ] },
  { match: /slippers?/i, jokes: [
    j(9.8, 'pun', "You're returning the slippers? Getting cold feet."),
    j(9.3, 'pun', "The slippers are too big? Fine. I'll let this one slide.", 'big'),
    j(8.8, 'pun', "I had the slipper paperwork right here. It must have slipped my mind. Slipper'd it."),
  ] },
  { match: /waffle/i, jokes: [
    j(9.7, 'pun', "You're returning the waffle iron? Are you sure? You keep waffling."),
    j(9.4, 'pun', "The waffle iron's broken? Aw. Batter luck next time.", 'broken'),
    j(9.0, 'pun', "I'd say the waffle iron and I will miss you, but we're both off the grid."),
  ] },
  { match: /yoga/i, jokes: [
    j(9.7, 'pun', "You want a refund on a yoga mat? That's a stretch."),
    j(9.4, 'pun', "A yoga mat? Namaste right here till you find the receipt."),
    j(9.0, 'roast', "This yoga mat still has the wrapper on. That pose is called the Honest Customer."),
  ] },
  { match: /alarm clock|clock/i, jokes: [
    j(9.8, 'pun', "You're returning an alarm clock? It's about time."),
    j(9.5, 'roast', "You don't know when you got the alarm clock? It had one job. So did you."),
    j(9.1, 'pun', "The alarm clock doesn't go off? Then you slept on a good deal.", 'broken'),
  ] },
  { match: /umbrella/i, jokes: [
    j(9.6, 'pun', "You want your umbrella money back? Save it for a rainy day. It's going to be a wet one."),
    j(9.4, 'pun', "I tried to understand this umbrella return, but it went right over my head."),
    j(9.0, 'pun', "The umbrella won't open up? Give it time. It's been through a lot of storms.", 'broken'),
  ] },
  { match: /puzzle|jigsaw/i, jokes: [
    j(9.8, 'pun', "The puzzle's missing a piece? Hon, I need you to pull yourself together.", 'missing'),
    j(9.4, 'pun', "You're returning a jigsaw puzzle? I'm in pieces."),
    j(9.2, 'roast', "999 pieces out of 1,000 puzzle pieces is 99.9 percent. My second husband was a 40."),
  ] },
  { match: /cactus/i, jokes: [
    j(9.7, 'pun', "Somebody gave you a cactus? Wow. You really got stuck with that one."),
    j(9.4, 'pun', "Returning a cactus takes some nerve. This one's got the needles."),
    j(9.1, 'pun', "You couldn't keep a cactus alive? Well, don't desert it now.", 'broken'),
  ] },
  { match: /\bscale\b/i, jokes: [
    j(9.8, 'pun', "You're returning the bathroom scale? I don't take that lightly."),
    j(9.5, 'pun', "So you weighed your options on that scale, and every one was higher than you'd like."),
    j(9.1, 'roast', "The scale isn't broken, hon. It's December.", 'broken'),
  ] },
  { match: /blanket/i, jokes: [
    j(9.7, 'pun', "You can't just say the blanket's bad. That's a blanket statement."),
    j(9.5, 'literal', "The weighted blanket is too heavy? That's like returning a boat for being wet.", 'big'),
    j(9.0, 'pun', "Don't worry about the blanket, hon. I've got you covered."),
  ] },
  { match: /toaster/i, jokes: [
    j(9.6, 'pun', "You're returning a toaster? Well, this just popped up."),
    j(9.3, 'pun', "Here's to the toaster you didn't want. A toast. To the toaster."),
  ] },
  { match: /socks?/i, jokes: [
    j(9.6, 'pun', "You're returning socks? That's a bold step. A cold one, too."),
    j(9.3, 'literal', "Only one sock? Then it's a half-price refund and a whole mystery.", 'missing'),
  ] },
  { match: /\bmugs?\b/i, jokes: [
    j(9.5, 'pun', "You're returning a mug? With a face like that? Keep it, you've already got a matching one."),
    j(9.2, 'pun', "A mug return at Christmas. I've been mugged."),
  ] },
  { match: /scarf/i, jokes: [
    j(9.6, 'pun', "You're returning a scarf? That's a pain in the neck. So was the scarf."),
    j(9.2, 'pun', "Returning a scarf? All right, let's wrap this up."),
  ] },
];

export const BY_REASON = {
  small: [
    j(6.9, 'pun', "The {item} is too small? So's the refund. They're a set."),
    j(6.5, 'literal', "Have you tried standing further away from the {item}? That usually makes it worse."),
  ],
  big: [
    j(6.9, 'literal', "The {item} is too big? Then it's out of my hands. And yours. And the doorway."),
    j(6.5, 'pun', "The {item} is too big? That's a huge problem. Get it? I'll put it with the {item}."),
  ],
  duplicate: [
    j(6.9, 'literal', "You already have one {item}? Now you have a pair, and I have a headache."),
    j(6.5, 'pun', "Two of the same {item}? I'd make a joke, but you've already got that one."),
  ],
  missing: [
    j(6.9, 'literal', "Part of the {item} is missing? Then I'll give you part of a refund. The part that's missing."),
    j(6.5, 'pun', "The {item} is missing something? So's this joke. It had an ending when it left the factory."),
  ],
  broken: [
    j(6.9, 'pun', "The {item} is broke? So am I, hon. It's December 26th."),
    j(6.5, 'literal', "The {item} doesn't work? Neither does my cousin, and we kept him."),
  ],
  taste: [
    j(6.9, 'roast', "You don't like the {item}? I'd say it grows on you, but then you'd need a doctor."),
    j(6.5, 'literal', "There's no accounting for taste. There was an accountant for the {item}, but he returned it."),
  ],
};

export const GENERIC = [
  j(6.0, 'literal', "What's the difference between this {item} and my ex-husband? I'd need a receipt for the {item}."),
  j(5.8, 'literal', "Knock knock. Who's there? {item}. {item} who? See, it's forgotten you already."),
  j(5.6, 'literal', "Why did the {item} cross the road? To get to the returns desk. I watched it. Took all day."),
  j(5.4, 'roast', "I asked the {item} how it feels about you. It said it's keeping the receipt."),
  j(5.2, 'literal', "I'd tell you a joke about your {item}, but you'd only bring it back."),
  j(5.0, 'roast', "Santa checked his list twice. Nobody checked the {item} once."),
];
