import { trestlePrint, sealPrint } from './prints.js';
import { guideDiagram } from './board.js';
import { score, brassPoints, jointPoints, closingPoints, remaining } from './engine.js';
export const upper = word => word.toUpperCase();
export const pad = num => String(num).padStart(2,'0');
export const plateLabel = p => p.daily ? 'DAILY PLATE · '+new Date(p.day*86400000).toISOString().slice(0,10) : 'WORKSHOP PLATE '+pad(p.plate+1)+' / 12';
export function benchMarkup(s) {
  return `<div class="workspace"><section class="boardcard">
    <header class="platehead"><div><div class="caption"><b class="diamond"></b>${plateLabel(s.plate)}</div><h2>${s.plate.name}</h2></div>${trestlePrint()}</header>
    <div class="drawing"><div class="ruler"></div><div id="bridge"></div></div>
    <div class="farbank"><div><span class="caption">FAR BANK</span><strong>${upper(s.plate.goal)}</strong></div><p id="aim"></p></div>
    <div class="tally"><div><span class="caption">CUTS LEFT</span><span id="cuts"></span></div><div><span class="caption">PAR</span><b>${s.plate.par}</b></div><div><span class="caption">SCORE</span><b id="score"></b></div></div>
    </section><section id="stick" class="stick" aria-label="Composing stick"></section></div>
    <section class="rail" id="rail"></section>`;
}
export function setterMarkup() {
  return `<div class="sticktop"><span class="caption">COMPOSING STICK</span><span aria-hidden="true" class="screw"></span></div><h2>Cut a word<span>.</span></h2>
    <label class="sr" for="word">Your next word, four to eight letters</label>
    <div class="well"><input id="word" type="text" placeholder="Your word" autocomplete="off" spellcheck="false" maxlength="8" autocapitalize="characters"><button id="erase" aria-label="Delete last letter">⌫</button></div>
    <div class="proof" aria-live="polite"><b id="fit"></b><p id="note"></p></div>
    <div class="keyset" aria-label="Letter keys">${['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].map(row=>'<div>'+[...row].map(c=>'<button data-key="'+c+'" aria-label="Letter '+c+'">'+c+'</button>').join('')+'</div>').join('')}</div>
    <button class="lock" id="lock"><span>Lock joint</span><span aria-hidden="true">↵</span></button>
    <div class="helpers"><button id="undo">↶ &nbsp;Undo cut</button><button id="hint">◇ &nbsp;Seam hint</button></div>`;
}
export function receiptMarkup(s, best) {
  return `<div class="sticktop"><span class="caption">BRIDGE RECEIPT</span><span class="screw"></span></div><div class="receiptHead">${sealPrint()}<h2>Bridge<br>signed.</h2></div>
    <div class="receiptSum"><strong>${score(s)}</strong><span>POINTS</span></div><dl class="breakdown"><div><dt>Word cuts × joints</dt><dd>${jointPoints(s)}</dd></div><div><dt>Brass pin</dt><dd>+${brassPoints(s)}</dd></div><div><dt>Far-bank seal</dt><dd>+${closingPoints(s)}</dd></div></dl>
    <p class="parresult">${s.cuts.length} cuts / par ${s.plate.par} <b>${s.cuts.length===s.plate.par?'Right on par.':'Bridge complete.'}</b></p>
    <button id="next" class="lock"><span>${s.plate.daily?'Workshop plates':s.plate.plate===11?'Back to plate 01':'Next plate'}</span><span>→</span></button><div class="helpers"><button id="replay">↻ &nbsp;Play again</button><span>Best: ${best}</span></div>`;
}
export function guideMarkup() {
  return `<section class="guidebook"><header><div><span class="caption">THE FIELD GUIDE</span><h2>How to cut a joint.</h2></div><button id="back" class="outline">Back to bench ↗</button></header>
    <div class="leaves"><div class="guideart"><div class="caption">FIG. 1 &nbsp; / &nbsp; A THREE-WORD SPAN</div>${guideDiagram()}<div class="guideclose"><span class="caption">FINISH AT THE FAR BANK</span><strong>EL<em>BOW</em> → <em>BOW</em>LINE</strong></div></div>
    <div class="rules"><h3>One ending. A new beginning.</h3><p>Start each new word with <b>at least two</b> letters from the last word’s tail. Leave an unshared letter on both words.</p><p>Build with <b>4–8 letter</b> words, no repeats. End a word with the far bank’s beginning to seal the bridge in <b>five cuts or fewer.</b></p>
    <div class="tiers"><div><b>2</b> letters<strong>×1</strong></div><div><b>3</b> letters<strong>×2</strong></div><div><b>4+</b> letters<strong>×3</strong></div></div>
    <p class="fine">Word length × joint multiplier. Use the brass pin letter in new wood for +4 once. The final seam earns 2 points per shared letter.</p></div></div>
    <div class="guidefoot"><span><b>Type</b>, tap keys, or select a tray word. <b>Enter</b> locks it.</span><span><b>Undo</b> takes a cut back. <b>Hint</b> points to a route.</span></div>
    </section>`;
}
