// Alarme gerado com Web Audio API (sem arquivos .mp3).
let ctx = null;

function getContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

// Navegadores só liberam áudio depois de um toque do usuário.
export function unlockAudio() {
  try {
    const c = getContext();
    if (c && c.state === 'suspended') c.resume();
  } catch {
    /* ignora */
  }
}

export function playAlarm() {
  try {
    const c = getContext();
    if (!c) return;
    if (c.state === 'suspended') c.resume();
    const start = c.currentTime + 0.05;
    for (let i = 0; i < 6; i += 1) {
      const osc = c.createOscillator();
      const gain = c.createGain();
      const t = start + i * 0.28;
      osc.type = 'square';
      osc.frequency.value = i % 2 === 0 ? 988 : 740;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    }
  } catch {
    /* ignora */
  }
}

export function vibrate() {
  try {
    if (navigator.vibrate) navigator.vibrate([500, 150, 500, 150, 500]);
  } catch {
    /* ignora */
  }
}
