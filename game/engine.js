import { dictionary } from './dictionary.js';
import { seamLength, multiplier, fittingWords, routeMap } from './seams.js';

export function openBridge(plate) {
  return { plate, cuts:[], done:false };
}
export const tip = state => state.cuts.at(-1)?.word ?? state.plate.start;
export const remaining = state => state.plate.endless ? Infinity : state.plate.limit - state.cuts.length;
export const jointPoints = state => state.cuts.reduce((sum,cut) => sum + cut.base, 0);
export const brassPoints = state => state.cuts.some(cut => cut.pin) ? 4 : 0;
export const closingPoints = state => state.done ? 2 * state.cuts.at(-1).close : 0;
export const rarePoints = state => state.cuts.reduce((sum,cut) => sum + (cut.rare || 0), 0);
export const score = state => jointPoints(state) + brassPoints(state) + closingPoints(state) + rarePoints(state);
export const starsFor = state => state.cuts.length===state.plate.par ? 3 : state.cuts.length===state.plate.par+1 ? 2 : 1;
export const usedWords = state => new Set([state.plate.start,state.plate.goal,...state.cuts.map(c => c.word)]);

export function inspectCut(state, word) {
  const from = tip(state), {goal,pin,endless} = state.plate;
  const n = seamLength(from,word), close = goal ? seamLength(word,goal) : 0;
  const tail = n ? from.slice(-n) : word && Array.from({length:from.length-2},(_,i) => from.slice(i+1)).find(s => s.startsWith(word));
  const result = {word, n, tail, valid:false, close};
  if (state.done) return {...result, note:'This bridge is signed.'};
  if (!remaining(state)) return {...result, note:'All five cuts are used. Undo a cut to try another route.'};
  if (!word) return {...result, note:'Start with '+from.slice(-2).toUpperCase()+' or a longer tail.'};
  if (usedWords(state).has(word)) return {...result, note:'That word is already on the bridge. Try a new word.'};
  if (!n && tail) return {...result, note:'Add fresh letters after '+tail.toUpperCase()+' to finish the word.'};
  if (!n) return {...result, note:'No joint. Match 2 or more letters from the end of '+from.toUpperCase()+'.'};
  if (word.length < 4) return {...result, note:'Keep typing: words are 4–8 letters long.'};
  if (!dictionary.has(word)) return {...result, note:'Not in the dictionary. Try a different ending.'};
  const factor = multiplier(n);
  const added = word.slice(n);
  const rare = endless ? new Set(added.match(/[jqxz]/g) || []).size*5 : 0;
  const base = endless ? (n===2 ? 10 : n===3 ? 30 : 60) : word.length*factor;
  const pinSet = !endless && !brassPoints(state) && added.includes(pin);
  return {...result, valid:true, factor, base, pin:pinSet, rare,
    note:close ? 'Seals on '+goal.slice(0,close).toUpperCase()+'. Enter to finish.' :
      endless ? (rare ? 'Includes +'+rare+' for fresh rare letters.' : 'Keep the grain going. Enter to lock.') :
      pinSet ? 'Includes +4 for the brass '+pin.toUpperCase()+'.' : 'A clean fit. Enter to lock.'};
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
  const options = fittingWords(previous).filter(word => !used.has(word));
  if (state.plate.endless) {
    return options.map(word => ({
      word, n:seamLength(previous,word),
      onward:fittingWords(word).filter(next => !used.has(next)).length
    })).sort((a,b) => (b.onward>0)-(a.onward>0) || b.n-a.n || b.onward-a.onward || a.word.localeCompare(b.word,'en'));
  }
  const {distance} = routeMap(state.plate.goal, used);
  return options.map(word => ({
    word, n:seamLength(previous,word), left:distance.get(word) ?? Infinity
  })).sort((a,b) => a.left-b.left || b.n-a.n || a.word.localeCompare(b.word,'en'));
}
