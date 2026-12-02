import { dictionary } from './dictionary.js';
import { seamLength, multiplier, fittingWords, routeMap } from './seams.js';

export function openBridge(plate) {
  return { plate, cuts:[], done:false };
}
export const tip = state => state.cuts.at(-1)?.word ?? state.plate.start;
export const remaining = state => state.plate.limit - state.cuts.length;
export const jointPoints = state => state.cuts.reduce((sum,cut) => sum + cut.base, 0);
export const brassPoints = state => state.cuts.some(cut => cut.pin) ? 4 : 0;
export const closingPoints = state => state.done ? 2 * seamLength(tip(state),state.plate.goal) : 0;
export const score = state => jointPoints(state) + brassPoints(state) + closingPoints(state);
export const usedWords = state => new Set([state.plate.start,state.plate.goal,...state.cuts.map(c => c.word)]);

export function inspectCut(state, word) {
  const from = tip(state), goal = state.plate.goal;
  const n = seamLength(from,word);
  const result = {word, n, valid:false, close:seamLength(word,goal), known:dictionary.has(word)};
  if (state.done) return {...result, note:'This bridge is signed.'};
  if (!remaining(state)) return {...result, note:'All five cuts are on the bench. Undo a cut to try another route.'};
  if (!word) return {...result, note:'Start with '+from.slice(-2).toUpperCase()+' or a longer tail.'};
  if (usedWords(state).has(word)) return {...result, note:'That word is already on the bridge. Cut a new word.'};
  // A suffix that is still being typed is a live fit, not a spelling error.
  const tails = Array.from({length:from.length-2},(_,i) => from.slice(-i-2));
  const pending = tails.find(t => t.startsWith(word));
  if (!n && pending) return {...result, partial:true, tail:pending.length, note:'Matching '+pending.toUpperCase()+'. Keep typing to add new letters.'};
  if (!n) return {...result, note:'No joint. Begin with a tail of '+from.toUpperCase()+' (2+ letters).'};
  if (word.length < 4) return {...result, note:'Add another letter: cuts are 4–8 letters long.'};
  if (!result.known) return {...result, note:'Not in this word box. Try a different ending.'};
  const factor = multiplier(n), base = word.length * factor;
  const pin = !brassPoints(state) && word.slice(n).includes(state.plate.pin);
  return {...result, valid:true, factor, base, pin,
    note:result.close ? 'Reaches '+goal.toUpperCase()+' on '+goal.slice(0,result.close).toUpperCase()+'. Lock to finish.' :
      n >= 4 ? 'Master seam. Four or more shared letters triple the cut.' :
      n === 3 ? 'Deep joint. Three shared letters double the cut.' : 'Snug fit. Two shared letters make a steady joint.'};
}
export function lockCut(state, word) {
  const cut = inspectCut(state, word);
  if (cut.valid) {
    state.cuts.push(cut);
    state.done = cut.close > 0;
  }
  return cut;
}
export function undoCut(state) {
  state.done = false;
  return state.cuts.pop();
}
export function reachableCuts(state) {
  const used = usedWords(state), previous = tip(state);
  const {distance} = routeMap(state.plate.goal, used);
  return fittingWords(previous).filter(w => !used.has(w)).map(word => ({
    word, n:seamLength(previous,word), left:distance.get(word) ?? Infinity
  })).sort((a,b) => a.left-b.left || b.n-a.n || a.word.localeCompare(b.word,'en'));
}
