import { certifyPair, fittingWords } from './seams.js';
import { words } from './dictionary.js';

// The two anchors are free; par counts only the words a player cuts.
export const plates = [
  ['Paper Wharf', 'paper', 'bowline', 'h', 3],
  ['The Glazier’s Lamp', 'birch', 'lantern', 'a', 3],
  ['Otter Bank', 'otter', 'pebble', 'l', 3],
  ['The Old Foundry', 'hammer', 'rivet', 'a', 3],
  ['Briar Chapel', 'cherry', 'chapel', 't', 3],
  ['The Ink Garden', 'plum', 'vellum', 'r', 3],
  ['Cinder Marsh', 'cinder', 'marsh', 'e', 4],
  ['The Bell Tower', 'hazel', 'copper', 'n', 4],
  ['The Night Ferry', 'heron', 'lantern', 'i', 4],
  ['The Spinner’s Shed', 'copper', 'spindle', 'a', 4],
  ['Maple Hollow', 'heron', 'maple', 't', 5],
  ['The Last Loom', 'timber', 'spindle', 'r', 5]
].map(([name, start, goal, pin, par], plate) => ({ name, start, goal, pin, par, plate, limit: 5 }));

const starts = ['paper','timber','clover','birch','cherry','heron','cinder','silver','limpet','bookend','plum','otter','raven'];
const goals = ['bowline','spindle','pebble','maple','lantern','fern','marsh','rivet','anchor','amber','copper'];
const firstDay = Date.UTC(2026,11,2) / 86400000;
const wrap = (n, count) => ((n % count) + count) % count;
let dailyStock;

// Walk each of the v1 pairs once, in the same seeded order, then discard
// uncertified crossings before rotating. No pair repeats within a cycle.
export function dailyPlate(day) {
  if (!dailyStock) {
    dailyStock = [];
    const size = starts.length * goals.length;
    for (let i=0; i<size; i++) {
      const index = ((firstDay+i) * 19) % size;
      const start = starts[index % starts.length], goal = goals[Math.floor(index / starts.length)];
      const {par, ways, pinPool} = certifyPair(start, goal);
      if (par>=3 && par<=5 && ways>=2) dailyStock.push({start,goal,par,pinPool});
    }
  }
  const number = day-firstDay+1;
  const {start,goal,par,pinPool} = dailyStock[wrap(number-1,dailyStock.length)];
  return {name:'Daybreak Crossing',daily:true,start,goal,par,limit:5,
    pin:pinPool[wrap(day,pinPool.length)],day,number};
}

let readyStock;
function hasRun(word, depth, used = new Set()) {
  if (depth===0) return true;
  used.add(word);
  const found = fittingWords(word).some(next => !used.has(next) && hasRun(next,depth-1,used));
  used.delete(word);
  return found;
}
export function endlessPlate(previous, random = Math.random) {
  readyStock ??= words.filter(word => fittingWords(word).length>=2 && hasRun(word,4));
  const choices = readyStock.filter(word => word!==previous);
  return {name:'Endless Timber',start:choices[Math.floor(random()*choices.length)],endless:true};
}
