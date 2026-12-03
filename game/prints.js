// Small original line cuts for the printer's mark, timber viaduct and maker's seal.
export const makersMark = `<svg viewBox="0 0 72 66" aria-hidden="true"><g stroke="#31291f" stroke-width="2.2" stroke-linejoin="round"><path fill="#b84e31" d="m3 28 24-14 17 10-7 4 8 5 7-4 16 9-24 14z"/><path fill="#d68b60" d="m3 28 41 24v10L3 38z"/><path fill="#8e3e2a" d="m44 52 24-14v10L44 62z"/><path fill="#f0cd8d" d="m15 15 23-13 29 17-12 7-8-5-8 5 9 5-12 7z"/><path fill="#bb9864" d="m15 15 21 23v7L15 24z"/><path fill="#ddad70" d="m36 38 12-7v7l-12 7zm19-12 12-7v7l-12 7z"/><path fill="none" stroke-width="1" d="m10 34 27 15m-24-11 19 11m-7-35 13-7m-9 10 14-8m9 37 10-6"/></g></svg>`;
export function trestlePrint() {
  const piles = [43,94,145,196].map((x,i) => {
    const y = 60-i*3, foot = 93-i;
    return `<path fill="#d1bc91" d="M${x} ${y}l6-1 -7 ${foot-y+1} -5 1z M${x+27} ${y-2}l4 0 6 ${foot-y+3} -5 0z"/><path d="M${x-2} ${foot-3}l32 -${foot-y-2}m-29 3 32 ${foot-y-1}"/>`;
  }).join('');
  let railing='';
  for(let x=19;x<=240;x+=13) {
    let y=50-x*.063;
    railing+=`<path d="M${x},${y}v10m0-9 12 7"/>`;
  }
  let waves='';
  for(let i=0;i<36;i++) {
    const x=5+((i*67)%249),y=84+((i*13)%17);
    waves+=`<path d="M${x} ${y}q4 -1 9 0l${2+i%10} -1"/>`;
  }
  return `<svg viewBox="0 10 270 95" class="trestle" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><g opacity=".55" stroke-width=".85">${waves}<path d="m4 75 21-9 9 0m178-4 14-7 26-4m-39 16 21-6 19-1m-211 15-23 6"/></g><g stroke-width="1.4">${piles}<path fill="#e6d5ae" d="m9 61 232-15 17 3L22 67Z"/><path fill="#956f46" d="m22 67 236-18v4L22 72zm-13-6 13 6v5L9 65z"/><path d="m16 50 226-15 9 3-227 14m-8-2v10m9-8v12m226-26v11"/>${railing}<path d="m32 64 213-15M34 69l214-17"/></g></g></svg>`;
}
export function sealPrint() {
  const scallop=Array.from({length:72},(_,i)=>{
    const r=i%2?42:46, a=i*Math.PI/36;
    return [50+Math.cos(a)*r,50+Math.sin(a)*r].join(',');
  }).join(' ');
  return `<svg class="seal" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${scallop}" fill="#dfba67" stroke="#634a29"/><g fill="none" stroke="#695435"><circle cx="50" cy="50" r="36"/><circle cx="50" cy="50" r="32" stroke-dasharray="1 3"/><path stroke-width="4" d="m32 51 12 11 24-27"/></g></svg>`;
}

// An end-grain cut: each growth ring wanders around the pith, like a burin line.
export function timberPrint() {
  const rings = Array.from({length:12},(_,ring) => {
    const scale = 4+ring*3.1;
    const points = Array.from({length:48},(_,step) => {
      const a=step*Math.PI/24, radius=scale*(1+.045*Math.sin(a*5+ring*.31)+.09*Math.cos(a*3));
      return [79+Math.cos(a)*radius*1.32,49+Math.sin(a)*radius].map(n=>n.toFixed(1)).join(' ');
    });
    return `<path d="M${points.join('L')}Z" stroke-width="${ring%3===0?1.35:.72}"/>`;
  }).join('');
  return `<svg viewBox="0 0 180 95" class="trestle timber-print" aria-hidden="true"><g stroke="currentColor" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="m112 19 39 9 8 6 5 12-2 18-10 12-52 9m26-54 24 6m-25 3 33 5m-29 11 29-2m-34 13 33-5m-39 16 28-4m-68-27 17 2 13 13m-43-43 7 15m-32 33 15-5"/>
    ${rings}<path d="m8 78 19 3m-11 6 34 2m76-2 45-5m-11-58 11 1" opacity=".55"/></g></svg>`;
}
