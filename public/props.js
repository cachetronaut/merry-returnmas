// Which clay model is the thing you typed? The page uses this for the picture, the desk uses it for the joke.
const PROPS = [
  // sweaters with something on the front come first
  [/flamingo.*sweater|sweater.*flamingo/, 'sweater-flamingo'], [/cardigan/, 'sweater-cardigan'], [/hoodie/, 'sweater-hoodie'],
  ...Object.entries({ beard: /beard/, 'candy-canes': /candy|cane/, cat: /\bcat|kitten/, disco: /disco/, dog: /\bdog|pupp/, elf: /\belf/, fireplace: /fire/, gator: /gator|crocodile/, gingerbread: /ginger/, holly: /holly/, lobster: /lobster/, mistletoe: /mistletoe/, penguin: /penguin/, pineapple: /pineapple/, pompoms: /pom/, shark: /shark/, snowflake: /snowflake/, snowman: /snowm/, star: /\bstar/, tinsel: /tinsel/, tree: /tree/, tank: /vest|sleeveless|tank/ })
    .map(([k, re]) => [new RegExp(`(${re.source}).*(sweater|jumper|pullover)|(sweater|jumper|pullover).*(${re.source})`), `sweater-${k}`]),
  [/sweater|jumper|pullover/, 'sweater-ohno'],
  [/candle|\bwarmer/, 'gift-candle-warmer'], [/boomerang/, 'gift-boomerang'], [/karaoke|microphone/, 'gift-microphone'], [/fryer/, 'gift-air-fryer'], [/jeans|pants|trousers/, 'gift-jeans'], [/bookshel|\bshel(f|ves)\b|bookcase/, 'gift-bookshelf'],
  [/headphone|earbud|headset/, 'gift-headphones'], [/inflatable|palm/, 'gift-leaky-palm'], [/lobster/, 'gift-lobster'], [/fruit ?cake/, 'gift-fruitcake'], [/slipper/, 'gift-slippers'], [/waffle/, 'gift-waffle-iron'], [/yoga/, 'gift-yoga-mat'], [/clock/, 'gift-alarm-clock'],
  [/beach umbrella|parasol/, 'umbrella'], [/umbrella/, 'gift-umbrella'], [/puzzle|jigsaw/, 'gift-puzzle'], [/cactus/, 'gift-cactus'], [/\bscale\b/, 'gift-scale'], [/blanket/, 'gift-blanket'], [/toaster/, 'gift-toaster'], [/\bmugs?\b/, 'gift-mug'], [/\bsocks?\b/, 'gift-socks'], [/scarf|scarves/, 'gift-scarf'], [/pickleball/, 'gift-paddle'],
  [/pi(n|ñ)ata/, 'flamingo-pinata'], [/pool ring|inner tube|floatie/, 'flamingo-ring'], [/flamingo/, 'flamingo-lawn'], [/beach chair|lounger/, 'beach-chair'], [/hammock/, 'palm-hammock'], [/lighthouse/, 'lighthouse'], [/volcano/, 'volcano'], [/gingerbread/, 'gingerbread'], [/nutcracker/, 'nutcracker'],
  [/light ?bulb/, 'bulb-face'], [/string lights|(christmas|fairy) lights/, 'bulbs'], [/lantern/, 'lantern'], [/disco/, 'disco'], [/wreath/, 'wreath'], [/tinsel/, 'tinsel-boa'], [/star.*topper|tree topper/, 'star-topper'], [/ornament|bauble/, 'ornament-face'], [/neon/, 'neon-flamingo'], [/\bbell\b/, 'bell'], [/\bhorn\b/, 'horn'],
];
export const shelfFor = (item) => PROPS.find(([re]) => re.test(item.toLowerCase()))?.[1] || null;
// Close enough to look right on the desk, but not close enough to borrow the joke.
const LOOKS = [[/cake|cookie|chocolate|candy/, 'gift-fruitcake'], [/shoe|boot|sandal/, 'gift-slippers'], [/\bmat\b|\brug\b/, 'gift-yoga-mat'], [/watch/, 'gift-alarm-clock'], [/plant|succulent/, 'gift-cactus'], [/throw|quilt/, 'gift-blanket'], [/\bcup\b|glass/, 'gift-mug'], [/paddle|racket/, 'gift-paddle'], [/shirt|coat|jacket/, 'sweater-ohno']];
export const propFor = (item) => shelfFor(item) || LOOKS.find(([re]) => re.test(item.toLowerCase()))?.[1] || 'gift-watching';
