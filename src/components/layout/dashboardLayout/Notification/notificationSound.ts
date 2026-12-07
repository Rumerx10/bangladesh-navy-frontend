/** A short two-note chime, synthesised with the Web Audio API so there is no
 *  sound file to ship or license. */

const SOUND_STORAGE_KEY = "notification-sound";

let audioContext: AudioContext | null = null;

export const isSoundEnabled = () =>
  typeof window !== "undefined" &&
  localStorage.getItem(SOUND_STORAGE_KEY) !== "off";

export const setSoundEnabled = (enabled: boolean) => {
  localStorage.setItem(SOUND_STORAGE_KEY, enabled ? "on" : "off");
};

/** Browsers keep audio locked until the user clicks or types on the page.
 *  Call this from such an event; the context is created there, not earlier,
 *  so the browser never warns about a blocked AudioContext. */
export const unlockNotificationSound = () => {
  if (typeof window === "undefined" || !window.AudioContext) return;
  audioContext ??= new AudioContext();
  if (audioContext.state === "suspended") void audioContext.resume();
};

export const playNotificationSound = () => {
  // still locked (no click yet on this page) or muted: stay silent
  if (!isSoundEnabled() || audioContext?.state !== "running") return;

  const start = audioContext.currentTime;
  const notes: Array<[frequency: number, offset: number]> = [
    [880, 0], // A5
    [1318.5, 0.12], // E6
  ];

  for (const [frequency, offset] of notes) {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    // quick fade in and a soft tail, so it chimes rather than clicks
    const at = start + offset;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.2, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.35);

    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(at);
    oscillator.stop(at + 0.4);
  }
};
