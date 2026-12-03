import { plates, dailyPlate, endlessPlate } from './puzzles.js';
import { openBridge, tip, remaining, inspectCut, lockCut, undoCut, reachableCuts, score, starsFor } from './engine.js';
import { drawBridge } from './board.js';
import { makersMark } from './prints.js';
import { knock } from './audio.js';
import { soundOn, setSound, workshopStars, streak, highScore, recordHigh, recordBridge } from './progress.js';
import { upper, benchMarkup, setterMarkup, receiptMarkup, guideMarkup, catalogueMarkup, shareText } from './ui.js';

const $ = id => document.getElementById(id);
const today = () => Math.floor(Date.now()/86400000);
const states = {workshop:openBridge(plates[0])};
let mode='workshop', surface='bench', returnSurface='bench';
let draft='', message='', hint='', routes=[], combo=0;
const current = () => states[mode];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

function resetDraft() { draft=''; message=''; hint=''; }
function focusWord() { $('word')?.focus({preventScroll:true}); }
function soundIcon() {
  const sound = soundOn();
  $('sound').innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 9h4l5-4v14l-5-4H3z"/>'+
    (sound?'<path d="M16 8q5 4 0 8m2-11q8 7 0 14"/>':'<path d="m16 9 6 6m0-6-6 6"/>')+'</svg>';
  $('sound').setAttribute('aria-pressed',String(sound));
  $('sound').setAttribute('aria-label',sound?'Turn sound off':'Turn sound on');
}
function selectMode(next) {
  const previous = mode;
  mode=next;
  let dayChanged=false;
  if (mode==='daily') {
    const day=today();
    dayChanged=states.daily?.plate.day!==day;
    if (dayChanged) states.daily=openBridge(dailyPlate(day));
  }
  if (mode==='endless') states.endless ||= openBridge(endlessPlate());
  if (previous!==mode || dayChanged) { combo=0; resetDraft(); }
  show(mode==='workshop'?'catalogue':'bench');
}
function show(next = 'bench', arrival = false) {
  surface=next;
  for (const name of ['daily','workshop','endless']) $(name).setAttribute('aria-pressed',String(name===mode));
  $('guide').setAttribute('aria-pressed',String(surface==='guide'));
  if (surface==='guide') {
    $('page').innerHTML=guideMarkup();
    $('back').onclick=closeGuide;
    $('back').focus({preventScroll:true});
    return;
  }
  if (surface==='catalogue') {
    $('page').innerHTML=catalogueMarkup(plates,workshopStars,current().plate.plate);
    $('all-rules').onclick=openGuide;
    $('return-plate').onclick=()=>show();
    $('page').querySelectorAll('[data-plate]').forEach(button=>button.onclick=()=>{
      const plate=plates[Number(button.dataset.plate)];
      if (current().plate!==plate) restart(plate);
      else show();
    });
    return;
  }
  const state=current(), {plate}=state;
  $('page').innerHTML=benchMarkup(state,plate.daily?streak(plate.day):0,highScore());
  if (state.done) {
    $('stick').classList.add('receipt');
    if (arrival) $('stick').classList.add('arrival');
    $('stick').innerHTML=receiptMarkup(state,plate.daily?streak(plate.day):0);
    $('replay').onclick=()=>restart(plate);
    if (plate.daily) $('copy').onclick=copyDaily;
    else {
      $('catalogue').onclick=()=>show('catalogue');
      $('next').onclick=()=>plate.plate===plates.length-1?show('catalogue'):restart(plates[plate.plate+1]);
    }
  } else {
    routes=reachableCuts(state);
    $('stick').innerHTML=setterMarkup(plate.endless);
    $('word').value=draft;
    $('word').oninput=e=>edit(e.target.value);
    $('erase').onclick=()=>edit(draft.slice(0,-1),true);
    $('lock').onclick=commit;
    $('undo').disabled=!state.cuts.length;
    $('undo').onclick=undo;
    $('hint').onclick=showHint;
    $('stick').querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>edit(draft+b.dataset.key,true));
  }
  renderRail();
  proof(arrival);
  if (arrival) playJoin();
  if (state.done) $(plate.daily?'copy':'next').focus({preventScroll:true});
  else focusWord();
}
function restart(plate) {
  states[mode]=openBridge(plate);
  combo=0;
  resetDraft();
  show();
}
function openGuide() { returnSurface=surface; show('guide'); }
function closeGuide() { show(returnSurface); }
function edit(text, focus=false) {
  if (!remaining(current())) return;
  draft=text.toLowerCase().replace(/[^a-z]/g,'').slice(0,8);
  if ($('word').value!==draft) $('word').value=draft;
  message='';
  proof();
  if (focus) focusWord();
}
function proof(settled=false) {
  const state=current(), {plate,cuts}=state;
  const cut=inspectCut(state,draft);
  $('bridge').innerHTML=drawBridge(state,draft,cut);
  $('score').textContent=score(state);
  $('cuts').innerHTML='<strong>'+cuts.length+(plate.endless?'':' / '+plate.limit)+'</strong>'+
    (plate.endless?'':'<span class="pips" aria-hidden="true">'+Array.from({length:plate.limit},(_,i)=>'<i class="'+(i<cuts.length?'on':'')+'"></i>').join('')+'</span>');
  if (plate.endless) {
    $('aim').textContent='Add a fresh rare letter for +5.';
    $('par').textContent=highScore();
  } else {
    const seam=upper(plate.goal.slice(0,state.done?cuts.at(-1).close:cut.close || 2));
    $('aim').textContent=state.done?'Sealed on '+seam+'.':cut.valid && cut.close?
      'Ready to seal on '+seam+'.':'Finish on '+upper(plate.goal.slice(0,2))+' or a longer prefix.';
  }
  if (state.done) return;
  const exhausted=!remaining(state), stranded=!routes.length;
  const lostRoute=!draft && !plate.endless && cuts.length && !routes.some(c=>c.left<=remaining(state));
  const depth=settled ? cuts.at(-1).n : cut.n || (cut.tail && draft.length===cut.tail.length ? cut.tail.length : 0);
  const benefit=cut.valid ? cut.base+(cut.pin?4:0)+cut.rare+2*cut.close : 0;
  const label=depth ? depth+'-LETTER '+(depth>=3?'DEEP JOINT':'JOINT') : cut.tail?'ALIGNING '+upper(cut.tail):'';
  $('fit').textContent=exhausted?'OUT OF CUTS':stranded?'END OF THE GRAIN':label || 'MATCH THE TAIL';
  $('fit').className=depth>=3?'deep':depth?'good':'';
  if (benefit) $('fit').textContent+=' / +'+benefit+' pts';
  $('note').textContent=exhausted?'Undo a cut to reopen the bridge.':stranded?
    (plate.endless?'No unused word fits. Undo or start new timber.':'No unused word fits. Undo a cut to reopen the bridge.'):
    lostRoute?'No route fits the cuts left. Undo to try a different tail.':message || cut.note;
  $('feedback').textContent=message;
  $('lock').dataset.ready=String(cut.valid);
  $('lock').disabled=exhausted || stranded;
  $('word').readOnly=exhausted;
  $('stick').querySelectorAll('[data-key], #erase').forEach(b=>b.disabled=exhausted);
}
function commit() {
  const state=current(), cut=lockCut(state,draft);
  if (!cut.valid) {
    combo=0;
    $('note').textContent=cut.note;
    $('fit').textContent='CUT NOT LOCKED';
    $('fit').className='invalid';
    $('feedback').textContent=cut.note;
    if (!reduceMotion.matches) $('word').animate([{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'none'}],{duration:160});
    focusWord();
    return;
  }
  combo++;
  if (soundOn()) void knock(cut.n,combo,state.done);
  if (state.plate.endless) recordHigh(score(state));
  if (state.done) recordBridge(state.plate,starsFor(state));
  resetDraft();
  message=upper(cut.word)+' locked · +'+(cut.base+cut.rare+(cut.pin?4:0))+' points.';
  show('bench',true);
}
function playJoin() {
  if (reduceMotion.matches) return;
  const end=[...document.querySelectorAll('#bridge .bridge-row.cut')].at(-1);
  end?.animate([
    {translate:'0 5px',opacity:.78},{translate:'0 -1px',opacity:1,offset:.73},{translate:'0 0',opacity:1}
  ],{duration:220,easing:'cubic-bezier(.2,.8,.3,1)'});
}
function undo() {
  const cut=undoCut(current());
  if (!cut) return;
  combo=0;
  resetDraft();
  message='Removed '+upper(cut.word)+'. Try another tail.';
  show();
}
function renderRail() {
  const state=current(), {plate,cuts}=state;
  const rail=$('rail');
  const pinSet=cuts.some(c=>c.pin);
  const pin=plate.endless?'<button class="outline new-timber" id="new-run" title="Start from a new word; your best stays">New timber ↗</button>':
    `<div class="pin"><b>◆ ${upper(plate.pin)}</b> ${pinSet?'Pin set · +4':'Brass pin · +4'}</div>`;
  if (state.done) {
    rail.innerHTML='<span class="caption railname">SIGNED ROUTE</span><div class="signedroute">'+[plate.start,...cuts.map(c=>c.word),plate.goal].map(upper).join(' <i>→</i> ')+'</div>';
  } else if (hint) {
    rail.innerHTML='<span class="caption railname">HINT</span><b class="hinttext" id="hint-text" role="status">'+hint+'</b><button class="trayback" id="trayback">Close hint</button>'+pin;
    $('trayback').onclick=()=>{hint=''; renderRail(); focusWord();};
  } else if (plate.endless) {
    rail.innerHTML='<span class="caption railname">JOINT POINTS</span><div class="endless-rates"><span>2 letters <b>+10</b></span><span>3 letters <b>+30</b></span><span>4+ letters <b>+60</b></span></div>'+pin;
  } else if (plate.plate===0 && !cuts.length) {
    const picks=['perch','error','erase'].filter(w=>routes.some(c=>c.word===w));
    rail.innerHTML='<span class="caption railname">TRY A FIRST CUT</span><div class="chips">'+picks.map(word=>'<button data-choice="'+word+'">'+upper(word)+'</button>').join('')+'</div>'+pin;
    rail.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>edit(b.dataset.choice,true));
  } else {
    rail.innerHTML='<span class="bench-note">Lock a word with <kbd>Enter</kbd> · Undo from an empty input with <kbd>Backspace</kbd></span>'+pin;
  }
  $('new-run')?.addEventListener('click',()=>restart(endlessPlate(plate.start)));
}
function showHint() {
  const state=current(), {plate}=state;
  const best=plate.endless ? routes[0] : routes.find(c=>c.left<=remaining(state));
  if (!best) hint='No route fits from here. Undo and try a different tail.';
  else {
    const word=best.word, first=upper(word[0]);
    const last=word.length-best.n>1?' and ends with '+upper(word.at(-1)):'';
    const direction=plate.endless ? (best.onward?' It leaves room for another cut.':' It is a final cut.') :
      (best.left===1?' It reaches the far bank.':' A '+best.left+'-cut route still fits.');
    hint=best.n+'-letter joint · '+word.length+' letters, starts with '+first+last+'.'+direction;
  }
  renderRail();
  focusWord();
}
async function copyDaily() {
  const value=shareText(current()), button=$('copy'), status=$('copy-status');
  try {
    await navigator.clipboard.writeText(value);
    if (button.isConnected) status.textContent='Copied to clipboard.';
  } catch {
    if (!button.isConnected) return;
    const field=document.createElement('textarea');
    field.className='manual-share';
    field.readOnly=true;
    field.value=value;
    field.setAttribute('aria-label','Daily result to copy');
    const existing=$('stick').querySelector('textarea');
    if (existing) existing.replaceWith(field);
    else $('stick').querySelector('.share-card').after(field);
    field.focus();
    field.select();
    status.textContent='Use your copy shortcut.';
  }
}
$('mark').innerHTML=makersMark;
$('guide').onclick=()=>surface==='guide'?closeGuide():openGuide();
for (const name of ['daily','workshop','endless']) $(name).onclick=()=>selectMode(name);
$('sound').onclick=()=>{
  const next=!soundOn();
  setSound(next);
  soundIcon();
  if (next) void knock(2);
};
document.addEventListener('keydown',event=>{
  if (event.key==='Escape' && surface!=='bench') {
    event.preventDefault();
    if (surface==='guide') closeGuide();
    else show();
    return;
  }
  if (surface!=='bench'||current().done||event.ctrlKey||event.altKey||event.metaKey||event.isComposing) return;
  if (event.key==='Backspace' && !draft && current().cuts.length) {
    event.preventDefault(); undo();
  } else if (event.key==='Enter' && document.activeElement===$('word')) {
    event.preventDefault();
    if (!$('lock').disabled) commit();
  } else if (document.activeElement!==$('word') && /^[a-z]$/i.test(event.key)) {
    event.preventDefault(); edit(draft+event.key,true);
  }
});
soundIcon();
show();
