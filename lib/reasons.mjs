// What's wrong with it, in one word the rest of the desk understands.
const KINDS = [
  ['small', /too (small|tight|short)|doesn'?t fit|does not fit|shrunk/i],
  ['big', /too (big|large|long|loose|heavy)|takes? up|huge/i],
  ['duplicate', /already (have|own|got)|have (one|two|three|four|\d+)|another one|duplicate|second one/i],
  ['missing', /missing|incomplete|no (instructions|screws|manual)/i],
  ['broken', /broken?|doesn'?t work|does not work|leaks?|dead|cracked|stopped|faulty|won'?t/i],
  ['taste', /ugly|hideous|hate|don'?t like|not my|taste|colou?r|scary|smells?|annoying|loud|never/i],
];
export const reasonKind = (reason) => KINDS.find(([, re]) => re.test(reason || ''))?.[0] || 'none';
export const REASON_RE = new RegExp(KINDS.map(([, re]) => re.source).join('|'), 'i');
