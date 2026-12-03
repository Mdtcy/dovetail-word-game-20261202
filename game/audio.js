// A hard attack, two short wood modes, then a soft pitched bar.
let audio;
function strike(time, fraction, pitch, volume, decay) {
  const body = audio.createOscillator(), level = audio.createGain();
  body.type = 'sine';
  body.frequency.setValueAtTime(pitch*fraction,time);
  body.frequency.exponentialRampToValueAtTime(pitch,time+0.024);
  level.gain.setValueAtTime(0.0001,time);
  level.gain.exponentialRampToValueAtTime(volume,time+0.003);
  level.gain.exponentialRampToValueAtTime(0.0001,time+decay);
  body.connect(level).connect(audio.destination);
  body.start(time);
  body.stop(time+decay+0.005);
}
export async function knock(depth, combo = 0, finish = false) {
  if (!window.AudioContext) return;
  audio ||= new AudioContext();
  try { if (audio.state==='suspended') await audio.resume(); } catch { return; }
  const time = audio.currentTime;
  strike(time,1.16,172,0.20,0.098);
  strike(time+0.007,1.85,544,0.065,0.068);
  if (!combo) return;
  const tonic = 261.63 * [1,9/8,5/4,4/3,3/2][Math.min(combo-1,4)];
  const chord = finish ? [1,5/4,3/2,2] : depth>=3 ? [1,3/2] : [1];
  chord.forEach((interval,i) => {
    strike(time+0.041+i*(finish ? 0.054 : 0.035),1.012,tonic*interval,0.082,0.245);
  });
}
