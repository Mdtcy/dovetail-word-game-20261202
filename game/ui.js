import { trestlePrint, sealPrint, timberPrint } from './prints.js';
import { guideDiagram } from './board.js';
import { score, brassPoints, jointPoints, closingPoints, starsFor } from './engine.js';

export const upper = word => word.toUpperCase();
export const pad = (num, length=2) => String(num).padStart(length,'0');
export const dailyNumber = p => '#'+pad(p.number,3);
const tierNames = ['Apprentice','Joiner','Master'];

function stars(score) {
  return `<span class="stars" role="img" aria-label="${score} of 3 stars">${'★'.repeat(score)}<span>${'☆'.repeat(3-score)}</span></span>`;
}
export function benchMarkup(s, streak, best) {
  const p=s.plate;
  const title=p.daily ? 'Daily Cut '+dailyNumber(p) : p.name;
  const line=p.endless ? 'Link words until the grain runs out.' : p.daily ?
    `<b id="streak">${streak} day${streak===1?'':'s'} streak</b><span aria-hidden="true"> / </span><time>${new Date(p.day*86400000).toISOString().slice(0,10)}</time>` :
    `<b>${tierNames[p.par-3]}</b><span aria-hidden="true"> / </span>Plate ${pad(p.plate+1)} of 12`;
  return `<div class="workspace ${p.endless?'endless-workspace':''}"><section class="boardcard">
    <header class="platehead"><div><h2>${title}</h2><div class="plate-meta">${line}</div></div>${p.endless?timberPrint():trestlePrint()}</header>
    <div class="drawing"><div class="ruler"></div><div id="bridge"></div></div>
    <div class="farbank"><div>${p.endless?'<span class="caption">RARE LETTERS</span><strong>J Q X Z</strong>':`<span class="caption">FAR BANK</span><strong>${upper(p.goal)}</strong>`}</div><p id="aim"></p></div>
    <div class="tally"><div><span class="caption">CUTS</span><span id="cuts"></span></div><div><span class="caption">${p.endless?'BEST':'PAR'}</span><b id="par">${p.endless?best:p.par}</b></div><div><span class="caption">SCORE</span><b id="score"></b></div></div>
    </section><section id="stick" class="stick" aria-label="Composing stick"></section></div>
    <section class="rail" id="rail"></section>`;
}
export function setterMarkup(endless) {
  return `<div class="sticktop"><label for="word">Your next word</label><span aria-hidden="true" class="screw"></span></div><h2>${endless?'Follow the grain':'Cut a word'}<span>.</span></h2>
    <div class="well"><input id="word" type="text" placeholder="Type here" autocomplete="off" spellcheck="false" maxlength="8" autocapitalize="characters" aria-describedby="note"><button id="erase" aria-label="Delete last letter">⌫</button></div>
    <div class="proof"><b id="fit"></b><p id="note"></p><span id="feedback" class="sr" role="status"></span></div>
    <div class="keyset" aria-label="Letter keys">${['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].map(row=>'<div>'+[...row].map(c=>'<button data-key="'+c+'" aria-label="Letter '+c+'">'+c+'</button>').join('')+'</div>').join('')}</div>
    <button class="lock" id="lock"><span>Lock joint</span><span aria-hidden="true">↵</span></button>
    <div class="helpers"><button id="undo" title="Backspace with an empty word">↶ &nbsp;Undo</button><button id="hint">◇ &nbsp;Hint</button></div>`;
}
function grain(cuts, text=false) {
  return cuts.map(({n}) => text ? (n>=4?'▩':n===3?'▧':'▦') :
    `<i class="grain grain-${Math.min(n,4)}" title="${n}-letter joint"></i>`).join(text?' ':'');
}
export function shareText(state) {
  const stars=starsFor(state);
  const cuts=state.cuts;
  return `Dovetail · Daily Cut ${dailyNumber(state.plate)}\n${'★'.repeat(stars)}${'☆'.repeat(3-stars)} · ${cuts.length} cuts / par ${state.plate.par}\n${grain(cuts,true)} · ${cuts.filter(c=>c.n>=3).length} deep joint${cuts.filter(c=>c.n>=3).length===1?'':'s'}`;
}
export function receiptMarkup(s, currentStreak) {
  const deep = s.cuts.filter(c=>c.n>=3).length;
  const length = s.cuts.length, medal=starsFor(s);
  const daily = s.plate.daily;
  const card = daily ? `<div class="share-card"><div><b>Daily Cut ${dailyNumber(s.plate)}</b><span>Spoiler-free</span></div>
    <div><span class="grain-strip" role="img" aria-label="Joint lengths: ${s.cuts.map(c=>c.n).join(', ')}">${grain(s.cuts)}</span><strong>${currentStreak} day${currentStreak===1?'':'s'} streak</strong></div></div>` :
    `<dl class="breakdown"><div><dt>Word cuts</dt><dd>${jointPoints(s)}</dd></div><div><dt>Brass pin</dt><dd>+${brassPoints(s)}</dd></div><div><dt>Far-bank seal</dt><dd>+${closingPoints(s)}</dd></div></dl>`;
  return `<div class="receiptHead">${sealPrint()}<h2>Bridge<br> signed.</h2></div>
    <div class="receipt-meta">${stars(medal)}<b>${length} cuts / par ${s.plate.par}</b></div>
    <div class="receipt-score"><strong>${score(s)} pts</strong><span${deep?' class="deep-award"':''}>${deep?deep+' deep joint'+(deep===1?'':'s'):'Bridge complete'}</span></div>
    ${card}<div class="receipt-actions"><button id="${daily?'copy':'next'}" class="lock"><span>${daily?'Copy result':s.plate.plate===11?'Choose a plate':'Next plate'}</span><span aria-hidden="true">${daily?'↗':'→'}</span></button>
    <div class="helpers"><button id="replay">↻ &nbsp;Play again</button>${daily?'<span id="copy-status" role="status"></span>':'<button id="catalogue">All plates</button>'}</div></div>`;
}
export function guideMarkup(embedded = false) {
  const rules = `<div class="guideart">${guideDiagram()}<div class="guideclose"><span class="caption">FINISH AT THE FAR BANK</span><strong>EL<em>BOW</em> → <em>BOW</em>LINE</strong></div></div>
    <div class="rules"><h3>Overlap 2+ letters.</h3><p>Match the tail of the last word to the start of the next. Both words keep at least one unshared letter.</p>
    <p>Use <b>4–8 letter</b> words without repeats. To seal a bridge, match the far bank’s beginning within <b>five cuts</b>.</p>
    <div class="tiers"><div><b>2</b> letters<strong>×1</strong></div><div><b>3</b> letters<strong>×2</strong></div><div><b>4+</b> letters<strong>×3</strong></div></div>
    <p class="fine">Bridge points: word length × the multiplier above. One brass pin adds 4; the seal adds 2 per shared letter. Par earns 3 stars; par + 1 earns 2; any other finish earns 1.</p>
    <p class="fine">Endless: +10 / +30 / +60 for those joints, and +5 for each distinct J, Q, X or Z in fresh letters.</p></div>`;
  if (embedded) return `<aside class="catalogue-guide"><h3>How to play</h3>${guideDiagram()}<p><b>Overlap 2+ letters.</b> Start with the last word’s tail, then add new letters. Reach the far bank in five cuts or fewer.</p><p><kbd>Enter</kbd> Lock <kbd>Backspace</kbd> Undo if empty</p><button id="all-rules" class="outline">Field guide ↗</button></aside>`;
  return `<section class="guidebook"><header><h2>How to cut a joint</h2><button id="back" class="outline">Back to bench ↗</button></header>
    <div class="leaves">${rules}</div>
    <div class="guidefoot"><span><b>Type</b> or tap the letter keys. <b>Enter</b> locks.</span><span>On an empty input, <b>Backspace</b> undoes. <b>Hint</b> points to a route.</span></div>
    </section>`;
}
export function catalogueMarkup(plates, workshopStars, currentPlate) {
  const tally = plates.reduce((sum,p)=>sum+workshopStars(p.plate),0);
  const groups = tierNames.map((name,tier)=>`<section class="plate-group"><h3>${name} <span>Par ${tier+3}</span></h3>
    ${plates.filter(p=>p.par===tier+3).map(p=>`<button class="plate-choice" data-plate="${p.plate}" ${p.plate===currentPlate?'aria-current="true"':''}>
    <span class="plate-index">${pad(p.plate+1)}</span><b>${p.name}</b>${stars(workshopStars(p.plate))}</button>`).join('')}</section>`).join('');
  return `<section class="guidebook catalogue"><header><div><h2>Workshop plates</h2><p>Choose a crossing to cut.</p></div>
    <div class="catalogue-progress"><strong>${tally} / 36</strong><span>stars earned</span></div></header>
    <div class="catalogue-leaves"><div class="plate-groups">${groups}</div>${guideMarkup(true)}</div>
    <div class="guidefoot"><span>Match the shortest route for three stars.</span><button class="outline" id="return-plate">Return to current plate →</button></div></section>`;
}
