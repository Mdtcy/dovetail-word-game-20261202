// Short, decaying pairs of woody partials. Sound is opt-in.
let audio;
export function knock(size, finish) {
  if (!window.AudioContext) return;
  audio ||= new AudioContext();
  if (audio.state === 'suspended') audio.resume().catch(() => {});
  const now = audio.currentTime;
  const tones = finish ? [328,438,548] : [190 + size*35, 410 + size*43];
  tones.forEach((frequency, i) => {
    const oscillator = audio.createOscillator(), gain = audio.createGain();
    const t = now + i*(finish ? 0.075 : 0.009);
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency,t);
    oscillator.frequency.exponentialRampToValueAtTime(frequency*.57,t+.1);
    gain.gain.setValueAtTime(.001,t);
    gain.gain.linearRampToValueAtTime(.14/(1+i),t+.004);
    gain.gain.exponentialRampToValueAtTime(.001,t+.16);
    oscillator.connect(gain); gain.connect(audio.destination);
    oscillator.start(t); oscillator.stop(t+.17);
  });
}
