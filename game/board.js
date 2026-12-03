import { seamLength, multiplier } from './seams.js';
import { tip } from './engine.js';

const stock = {
  start:['#38352b','#242419','#fff5dc'],
  wood:['#eedcb5','#ba9b6c','#2f2c24'],
  shared:['#ad452b','#7a311f','#fff8e6'],
  goal:['#34674d','#254c3a','#fff7db'],
  landing:['#d3e2ce','#829d82','#234f38'],
  fresh:['#faf5e7','#d3c7ac','#847967'],
  preview:['#efce7e','#ab7f39','#422f19'],
  ghost:['#fbf1d7','#c1a675','#8e7447']
};
function typeBlock(x,y,w,h,letter,color,draft) {
  const [paper,edge,ink]=stock[color], grain=['wood','start','shared','preview'].includes(color);
  return `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)})">
    <path fill="${edge}" d="M1 2h${w-2}v${h-1}l-2 3H3l-2-2z"/>
    <rect x="1" y="0" width="${w-2}" height="${h-2}" rx="2" fill="${paper}" stroke="${draft?'#a9854c':edge}" stroke-width="1.15" ${draft?'stroke-dasharray="3 2"':''}/>
    ${grain?`<g stroke="${ink}" opacity=".16" fill="none" stroke-width=".8"><path d="M4 4q${w*.3} 2 ${w*.58} 0m-${w*.34} ${h-10}q4-1 10 0"/><path d="M4 ${h-7}h${w*.19}"/></g>`:''}
    <text x="${w/2}" y="${h*.73}" text-anchor="middle" fill="${ink}" font-size="${Math.min(h*.74,w*.85)}" font-family="Georgia,serif" font-weight="bold">${letter.toUpperCase()}</text></g>`;
}
function smallText(x,y,text,color='#665741',anchor='start',size=10) {
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Menlo,monospace" font-size="${size}" font-weight="600" fill="${color}">${text}</text>`;
}
export function drawBridge(state, draft, inspection) {
  let rows=[{word:state.plate.start,n:0,kind:'start'}];
  for(const cut of state.cuts) rows.push({...cut,kind:'cut'});
  if (state.done) rows.push({word:state.plate.goal,n:seamLength(tip(state),state.plate.goal),kind:'goal'});
  else if (draft && inspection.tail) {
    const matched=inspection.n || draft.length;
    rows.push({word:inspection.n ? draft : inspection.tail+'·',n:inspection.tail.length,matched,kind:'draft'});
  } else if (!state.cuts.length && !draft) {
    rows.push({word:state.plate.start.slice(-2)+'···',n:2,matched:2,kind:'blank'});
  }
  const trimmed=state.plate.endless ? Math.max(0,rows.length-5) : 0;
  if (trimmed) rows=rows.slice(trimmed);
  let column=0, width=0;
  rows.forEach((row,i)=>{
    if(i) column+=rows[i-1].word.length-row.n;
    row.col=column; width=Math.max(width, column+row.word.length);
  });
  const unit=Math.min(52,668/width), gap=Math.min(61,251/Math.max(1,rows.length-1));
  const height=Math.min(50,gap-6), x0=29, y0=31+Math.max(0,(228-(rows.length-1)*gap)*.23);
  let svg=trimmed ? smallText(31,24,'EARLIER CUTS / '+trimmed,'#685643','start',10) : '';
  rows.forEach((row,i)=>{
    const x=x0+row.col*unit,y=y0+gap*i,next=rows[i+1];
    svg+='<g class="bridge-row '+row.kind+'">';
    if(i) {
      for(let k=0;k<Math.min(row.n,row.word.length);k++) {
        const active=row.kind==='draft' && k<row.matched;
        const cx=x+(k+.5)*unit, top=y-gap+height-1, half=unit*.17;
        svg+=`<path d="M${cx-half} ${top}h${2*half}l${-half*.34} ${(y-top)*.55}l${half*.34} ${(y-top)*.45}h${-2*half}l${half*.34} ${-(y-top)*.45}z" fill="${active?'#f6da88':'#d6a357'}" stroke="#986537" stroke-width=".9" ${row.kind==='draft'&&!active?'opacity=".4"':''}/>`;
      }
    }
    for(let j=0;j<row.word.length;j++) {
      const incoming=j<row.n, outgoing=next && j>=row.word.length-next.n;
      const kind=row.kind, draft=kind==='draft'||kind==='blank';
      const landing=kind==='draft' && inspection.valid && inspection.close && j>=row.word.length-inspection.close;
      const previewTail=next?.kind==='draft' && outgoing;
      const offered=previewTail && j>=row.word.length-next.n+next.matched;
      const color=kind==='goal'?'goal':draft?(incoming?(j<row.matched?'preview':'ghost'):landing?'landing':'fresh'):
        previewTail?(offered?'ghost':'preview'):incoming||outgoing?'shared':kind==='start'?'start':'wood';
      svg+=typeBlock(x+j*unit,y,unit,height,row.word[j],color,draft && (!incoming || j>=row.matched));
    }
    const label=row.kind==='start'?(state.plate.endless?'FIRST TIMBER':'NEAR BANK'):row.kind==='goal'?'FAR BANK':
      row.kind==='blank'?'FIRST CUT':row.kind==='draft'?(row.matched>=3?'DEEP JOINT':row.matched>=2?'2-LETTER JOINT':'ALIGNING'):
      state.plate.endless?'+'+(row.base+row.rare):row.n+'-LET ×'+multiplier(row.n);
    const labelX=x+row.word.length*unit+9, size=row.kind==='draft'?14:12;
    const tagWidth=Math.ceil(label.length*size*.61)+14;
    const left=labelX+tagWidth>750, color=row.kind==='goal'?'#2d644e':'#67462e';
    const tx=left?x-9:labelX, ty=y+height*.62;
    const tag=row.kind==='cut'||row.kind==='draft';
    if(tag) svg+=`<rect x="${left?tx-tagWidth:tx}" y="${ty-15}" width="${tagWidth}" height="21" rx="2" fill="${row.kind==='draft'&&row.matched>=3?'#efd08b':'#eddbad'}" stroke="#b29765"/>`;
    svg+=smallText(tx+(left?-7:7),ty,label,color,left?'end':'start',size);
    svg+='</g>';
  });
  if(rows.at(-1).kind==='blank') {
    const yy=y0+gap+height+34;
    svg+=`<text x="32" y="${yy+16}" font-family="Georgia,serif" font-size="22" fill="#42392c">Start with ${state.plate.start.slice(-2).toUpperCase()}, or a longer tail.</text>`;
  }
  return `<svg class="bridge-diagram" viewBox="0 0 768 333" role="img" aria-label="Bridge: ${rows.map(r=>r.word).join(' to ')}"><title>Letterpress bridge</title>${svg}</svg>`;
}
export function guideDiagram() {
  const rows=[['paper',0],['perch',2],['chisel',5]];
  return `<svg viewBox="0 0 440 169" role="img" aria-label="Paper shares PER with perch; perch shares CH with chisel.">${rows.map(([w,col],i)=>[...w].map((c,j)=>typeBlock(4+(col+j)*39,4+i*54,39,43,c,i===0 && j<2?'start':i===2 && j>=2?'wood':'shared',false)).join('')).join('')}</svg>`;
}
