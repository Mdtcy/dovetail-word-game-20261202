const storageKey = 'dovetail:progress:2';
const defaults = {daily:{}, workshop:{}, sound:false, high:0};
let ledger = defaults;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved) ledger = {...defaults,...saved};
} catch {
  // The bench still works in a private or storage-blocked frame.
}
function save() {
  try { localStorage.setItem(storageKey,JSON.stringify(ledger)); } catch {}
}
export const soundOn = () => ledger.sound;
export function setSound(value) {
  ledger.sound = value;
  save();
}
export const workshopStars = index => ledger.workshop[index] || 0;
export const dailyStars = day => ledger.daily[day] || 0;
export const highScore = () => ledger.high;
export function recordHigh(points) {
  if (points>ledger.high) {
    ledger.high = points;
    save();
  }
}
export function recordBridge(plate, stars) {
  const [record, id] = plate.daily ? [ledger.daily,plate.day] : [ledger.workshop,plate.plate];
  if (stars > (record[id] || 0)) {
    record[id] = stars;
    save();
  }
}
export function streak(day) {
  let days = 0;
  for (let cursor=dailyStars(day) ? day : day-1; dailyStars(cursor); cursor--) days++;
  return days;
}
