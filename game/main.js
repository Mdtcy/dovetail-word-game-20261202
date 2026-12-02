import { plates, dailyPlate } from './puzzles.js';
import { certifyPair } from './seams.js';
import { openBridge, tip, remaining, inspectCut, lockCut, undoCut, reachableCuts, score, brassPoints } from './engine.js';
import { drawBridge } from './board.js';
import { makersMark } from './prints.js';
import { knock } from './audio.js';
import { upper, pad, benchMarkup, setterMarkup, receiptMarkup, guideMarkup } from './ui.js';

const $ = id => document.getElementById(id);
const book = openBridge(plates[0]);
let state=book, bookState=book, dayState, draft='', guide=false, sound=false, routes=[], hint='', last='';
const bestKey=()=> 'dovetail:best:'+state.plate.start+'-'+state.plate.goal;
const bestMemory=new Map();
function bestScore(save) {
  let value=bestMemory.get(bestKey()) || 0;
  try { value=Math.max(value,Number(localStorage.getItem(bestKey()))||0); } catch {}
  if(save && score(state)>value) {
    value=score(state); bestMemory.set(bestKey(),value);
    try { localStorage.setItem(bestKey(),String(value)); } catch {}
  }
  return value;
}
function resetDraft() { draft=''; hint=''; last=''; }
function returnFocus() { $('word')?.focus({preventScroll:true}); }
function soundIcon() {
  $('sound').innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 9h4l5-4v14l-5-4H3z"/>'+(sound?'<path d="M16 8q5 4 0 8m2-11q8 7 0 14"/>':'<path d="m16 9 6 6m0-6-6 6"/>')+'</svg>';
  $('sound').setAttribute('aria-pressed',String(sound));
  $('sound').setAttribute('aria-label',sound?'Turn sound off':'Turn sound on');
}
function view() {
  $('guide').setAttribute('aria-pressed',String(guide));
  $('daily').textContent=state.plate.daily?'Workshop plates':'Daily plate';
  if(guide) {
    $('page').innerHTML=guideMarkup(); $('back').onclick=toggleGuide; $('back').focus(); return;
  }
  $('page').innerHTML=benchMarkup(state);
  if(state.done) {
    $('stick').classList.add('receipt');
    $('stick').innerHTML=receiptMarkup(state,bestScore(true));
    $('next').onclick=()=>{
      if(state.plate.daily) state=bookState;
      else state=bookState=openBridge(plates[(state.plate.plate+1)%plates.length]);
      resetDraft(); view();
    };
    $('replay').onclick=()=>{
      state=openBridge(state.plate); if(state.plate.daily) dayState=state; else bookState=state;
      resetDraft(); view();
    };
  } else {
    routes=reachableCuts(state);
    $('stick').innerHTML=setterMarkup();
    $('word').value=draft;
    $('word').oninput=e=>edit(e.target.value);
    $('erase').onclick=()=>edit(draft.slice(0,-1),true);
    $('lock').onclick=commit;
    $('undo').disabled=!state.cuts.length;
    $('undo').onclick=()=>{ const cut=undoCut(state); resetDraft(); last='Removed '+upper(cut.word)+'. Try another tail.'; view(); };
    $('hint').onclick=showHint;
    document.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>edit(draft+b.dataset.key,true));
  }
  renderRail(); proof();
  if(state.done) $('next').focus({preventScroll:true}); else returnFocus();
}
function edit(text,focus=false) {
  draft=text.toLowerCase().replace(/[^a-z]/g,'').slice(0,8);
  if($('word').value!==draft) $('word').value=draft;
  last=''; proof(); if(focus) returnFocus();
}
function proof() {
  const cut=inspectCut(state,draft);
  $('bridge').innerHTML=drawBridge(state,draft,cut);
  $('score').textContent=score(state);
  $('cuts').innerHTML='<strong>'+remaining(state)+'</strong> <span class="pips" aria-hidden="true">'+Array.from({length:state.plate.limit},(_,i)=>'<i class="'+(i<remaining(state)?'on':'')+'"></i>').join('')+'</span>';
  $('aim').textContent=state.done?'Sealed on '+upper(state.plate.goal.slice(0,state.cuts.at(-1).close))+'.':cut.valid && cut.close?'Ready to seal on '+upper(state.plate.goal.slice(0,cut.close))+' for +'+2*cut.close+'.':'End your last word with '+upper(state.plate.goal.slice(0,2))+' or a longer prefix.';
  if(state.done) return;
  const exhausted=!remaining(state);
  $('word').disabled=exhausted;
  $('fit').textContent=exhausted?'Out of cuts':cut.valid?(cut.close?'Far bank in reach':cut.n>=4?'Master seam':cut.n===3?'Deep joint':'Steady joint')+'  /  +'+(cut.base+(cut.pin?4:0)+2*cut.close)+' pts':draft?(cut.partial?'Picking up the tail':cut.n?'Checking the word':'No fit yet'):last?'Joint ledger':'Next joint';
  const cornered=!draft && state.cuts.length && !routes.some(c=>c.left<=remaining(state));
  $('note').textContent=cornered?'No route fits the remaining cuts. Undo to try a different tail.':(last&&!draft?last+' ':'')+cut.note;
  if(cut.valid && cut.pin) $('note').textContent+=' Brass '+upper(state.plate.pin)+' adds 4.';
  $('fit').className=cut.valid?'good':'';
  $('lock').dataset.ready=String(cut.valid);
  $('lock').disabled=exhausted;
  $('stick').querySelectorAll('[data-key], #erase').forEach(b=>b.disabled=exhausted);
}
function commit() {
  const cut=lockCut(state,draft);
  if(!cut.valid) {
    $('note').textContent=cut.note;
    $('word').animate([{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'none'}],{duration:160});
    returnFocus(); return;
  }
  if(sound) knock(cut.n,state.done);
  resetDraft(); last=upper(cut.word)+' locked for '+(cut.base+(cut.pin?4:0))+' points.';
  view();
}
function trayChoices() {
  // Mix a reachable cut with tempting side routes. Nothing locks on selection.
  const hero=state.plate.plate===0?{paper:'perch',perch:'chisel',chisel:'elbow'}[tip(state)]:undefined;
  const first=routes.find(c=>c.word===hero)||routes[0];
  if(!first || !remaining(state)) return [];
  const pick=[first];
  for(const c of [...routes].sort((a,b)=>b.n-a.n || Math.abs(a.word.length-5)-Math.abs(b.word.length-5))) {
    if(c.word!==first.word && pick.length<3) pick.push(c);
  }
  return pick.sort((a,b)=>a.word.localeCompare(b.word,'en'));
}
function renderRail() {
  if(state.done) {
    $('rail').innerHTML='<div class="railname"><span class="caption">SIGNED ROUTE</span></div><div class="signedroute">'+[state.plate.start,...state.cuts.map(c=>c.word),state.plate.goal].map(upper).join(' <i>→</i> ')+'</div>'; return;
  }
  const choices=trayChoices();
  $('rail').innerHTML='<div class="railname"><span class="caption">'+(hint?'SEAM HINT':'WORD TRAY')+'</span></div>'+
    (hint?'<b class="hinttext">'+hint+'</b><button class="trayback" id="trayback">Word tray ↩</button>': '<div class="chips">'+(choices.length?choices.map(c=>'<button data-choice="'+c.word+'">'+upper(c.word)+'</button>').join(''):'<span>Undo a cut to reopen the route.</span>')+'</div>')+
    '<div class="pin"><b>◆ '+upper(state.plate.pin)+'</b> '+(brassPoints(state)?'Pin set · +4':'Brass pin · +4')+'</div>';
  $('trayback')?.addEventListener('click',()=>{hint='';renderRail();returnFocus();});
  $('rail').querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>edit(b.dataset.choice,true));
}
function showHint() {
  const best=routes.find(c=>c.left<=remaining(state)), w=best?.word;
  hint=best?'Try '+upper(w.slice(0,best.n))+'…'+(w.length-best.n>2?upper(w.slice(-2)):w.length-best.n===2?upper(w.slice(-1)):'')+' ('+w.length+' letters). '+(best.left===1?'This cut reaches the far bank.':'A '+best.left+'-cut route still fits.'):'No route fits the cuts left. Undo the last joint.';
  renderRail();returnFocus();
}
function toggleGuide() {guide=!guide;view();}
$('mark').innerHTML=makersMark;
$('guide').onclick=toggleGuide;
$('daily').onclick=()=>{
  guide=false;
  if(state.plate.daily) state=bookState;
  else {
    const day=Math.floor(Date.now()/86400000);
    if(dayState?.plate.day!==day) dayState=openBridge(dailyPlate(day,certifyPair));
    state=dayState;
  }
  resetDraft(); view();
};
$('sound').onclick=()=>{sound=!sound;soundIcon();if(sound) knock(2,false);};
document.addEventListener('keydown',e=>{
  if(guide){ if(e.key==='Escape'){e.preventDefault();toggleGuide();} return; }
  if(e.ctrlKey||e.altKey||e.metaKey||state.done||!remaining(state)) return;
  if(e.key==='Enter' && document.activeElement===$('word')){e.preventDefault();commit();}
  else if(document.activeElement!==$('word') && /^[a-z]$/i.test(e.key)){e.preventDefault();edit(draft+e.key,true);}
});
soundIcon(); view();
