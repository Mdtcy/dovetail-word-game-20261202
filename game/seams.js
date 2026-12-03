import { words } from './dictionary.js';

// Both words must keep one unshared letter: every cut advances the bridge.
export function seamLength(left, right) {
  for (let size = Math.min(left.length, right.length) - 1; size >= 2; size--)
    if (left.endsWith(right.slice(0, size))) return size;
  return 0;
}
export const multiplier = length => Math.min(3, length - 1);
const prefixes = new Map(), tails = new Map();
for (const word of words) {
  for (let n = 2; n < word.length; n++) {
    for (const [table, part] of [[prefixes,word.slice(0,n)], [tails,word.slice(-n)]]) {
      if (!table.has(part)) table.set(part, []);
      table.get(part).push(word);
    }
  }
}
function neighbors(word, reverse) {
  const result = new Set();
  for (let n = 2; n < word.length; n++) {
    const list = reverse ? tails.get(word.slice(0,n)) : prefixes.get(word.slice(-n));
    for (const other of list || []) if (other !== word) result.add(other);
  }
  return [...result];
}
export const fittingWords = word => neighbors(word, false);

// Work backwards from the far bank. A hint never sends you back through a used word.
export function routeMap(goal, forbidden = new Set()) {
  const queue = [goal], distance = new Map([[goal,0]]), ways = new Map([[goal,1]]);
  for (let i = 0; i < queue.length; i++) {
    const word = queue[i], layers = distance.get(word) + 1;
    if (layers > 6) continue;
    for (const prev of neighbors(word, true)) {
      if (forbidden.has(prev)) continue;
      if (!distance.has(prev)) {
        queue.push(prev);
        distance.set(prev, layers);
        ways.set(prev, ways.get(word));
      } else if (distance.get(prev) === layers) {
        ways.set(prev, Math.min(1e6, ways.get(prev) + ways.get(word)));
      }
    }
  }
  return { distance, ways };
}
const certificates = new Map();
export function certifyPair(start, goal) {
  if (!certificates.has(goal)) certificates.set(goal, routeMap(goal));
  const map = certificates.get(goal);
  const par = (map.distance.get(start) ?? Infinity) - 1;
  let word = start, stock = '';
  if (par >= 3 && par <= 5) {
    for (let distance = par; distance > 0; distance--) {
      const next = fittingWords(word).find(w => map.distance.get(w) === distance);
      stock += next.slice(seamLength(word, next));
      word = next;
    }
  }
  return { par, ways: map.ways.get(start) || 0, pinPool: [...new Set(stock)].join('') };
}
