// The model writes several. This picks the groaniest one this desk hasn't heard, leaning towards the kind
// of joke that has been getting groans.
import { use } from './connectors/index.mjs';

const key = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export async function pickJoke(desk, { item, reason }) {
  const heard = new Set(desk.jokes.map((j) => key(j.text)));
  const liked = Object.entries(desk.groans).sort((a, b) => b[1] - a[1]).map(([style]) => style);
  const { out: written, by } = await use('model', 'jokes', { item, reason, liked, heard: desk.jokes.map((j) => j.text) });
  const total = Object.values(desk.groans).reduce((a, b) => a + b, 0);
  const lean = (style) => total ? 1.2 * ((desk.groans[style] || 0) / total) : 0;
  const fresh = written.filter((j) => j.text && !heard.has(key(j.text))).map((j) => ({ ...j, score: j.groan + lean(j.style) }));
  fresh.sort((a, b) => b.score - a.score);
  const best = fresh[0] || {
    text: `That's return number ${desk.count} and you've heard every ${item} joke I own. The ${item} is the joke now.`, style: 'roast', score: 0,
  };
  const joke = { id: `j${desk.jokes.length + 1}`, text: best.text, style: best.style, considered: written.length, by: best.own ? 'book' : by, groans: 0 }; // 'book': her own joke beat the model's
  desk.jokes.push(joke);
  return joke;
}

export function groan(desk, id) {
  const joke = desk.jokes.find((j) => j.id === id);
  if (!joke || joke.groans >= 25) return joke;
  joke.groans += 1;
  desk.groans[joke.style] = (desk.groans[joke.style] || 0) + 1;
  return joke;
}
