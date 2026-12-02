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

// Cross the two banks in a deterministic date-seeded order. Only certified pairs enter play.
export function dailyPlate(day, certify) {
  const starts = ['paper','timber','clover','birch','cherry','heron','cinder','silver','limpet','bookend','plum','otter','raven'];
  const goals = ['bowline','spindle','pebble','maple','lantern','fern','marsh','rivet','anchor','amber','copper'];
  const size = starts.length * goals.length;
  for (let trial = 0; trial < size; trial++) {
    const index = (day * 19 + trial * 17) % size;
    const start = starts[index % starts.length], goal = goals[Math.floor(index / starts.length)];
    const { par, ways, pinPool } = certify(start, goal);
    if (par >= 3 && par <= 5 && ways >= 2)
      return { name:'Daybreak Crossing', daily:true, start, goal, par, limit:5, pin:pinPool[day % pinPool.length], day };
  }
  throw new Error('No certified crossing in the daily pool.');
}
