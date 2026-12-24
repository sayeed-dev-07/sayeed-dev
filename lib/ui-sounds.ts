type UiSound = "click" | "navClick" | "type" | "submit";
type CloudDirection = "up" | "down" | "hop";

let audioContext: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let whooshBuffer: AudioBuffer | null = null;
let lastTypeSoundAt = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;

  try {
    const AudioCtor =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioContext || audioContext.state === "closed") {
      audioContext = new AudioCtor();
      noiseBuffer = createNoiseBuffer(audioContext);
      whooshBuffer = createWhooshBuffer(audioContext);
    }
    return audioContext;
  } catch {
    return null;
  }
}

function createNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * 0.025));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    // Tight exponential decay for a crisp, compact transient
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.14));
  }
  return buffer;
}

function createWhooshBuffer(ctx: AudioContext): AudioBuffer {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * 0.9));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // Softly smoothed pink-ish noise so filtered cloud swooshes sound airy, never harsh
  let last = 0;
  for (let i = 0; i < sampleCount; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.08 * white) / 1.08;
    data[i] = Math.max(-1, Math.min(1, last * 3.1));
  }
  return buffer;
}

function playNoiseTick(
  ctx: AudioContext,
  buffer: AudioBuffer | null,
  startAt: number,
  frequency: number,
  q: number,
  duration: number,
  volume: number,
  destination: AudioNode = ctx.destination
) {
  if (!buffer) return null;
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(frequency, startAt);
  filter.Q.setValueAtTime(q, startAt);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, startAt);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  source.start(startAt);
  source.stop(startAt + duration + 0.006);
  return source;
}

function playBodyTick(
  ctx: AudioContext,
  startAt: number,
  startFrequency: number,
  endFrequency: number,
  duration: number,
  volume: number,
  type: OscillatorType = "triangle",
  destination: AudioNode = ctx.destination
) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(startFrequency, startAt);
  oscillator.frequency.exponentialRampToValueAtTime(
    endFrequency,
    startAt + duration
  );
  gain.gain.setValueAtTime(volume, startAt);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  oscillator.connect(gain);
  gain.connect(destination);
  oscillator.start(startAt);
  oscillator.stop(startAt + duration + 0.006);
  return oscillator;
}

function createCancelableBus(ctx: AudioContext) {
  const bus = ctx.createGain();
  bus.gain.setValueAtTime(1, ctx.currentTime);
  bus.connect(ctx.destination);

  const activeSources: AudioScheduledSourceNode[] = [];
  let cancelled = false;

  const track = (node: AudioScheduledSourceNode | null) => {
    if (node) activeSources.push(node);
  };

  const cancel = () => {
    if (cancelled) return;
    cancelled = true;
    try {
      const now = ctx.currentTime;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setValueAtTime(Math.max(bus.gain.value, 0.0001), now);
      bus.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
      activeSources.forEach((node) => {
        try {
          node.stop(now + 0.026);
        } catch {
          // Node may have already ended
        }
      });
    } catch {
      // Ignore cleanup errors
    }
  };

  return { bus, track, cancel };
}

export function unlockUiAudio() {
  const ctx = getAudioContext();
  if (ctx && ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
}

export function playUiSound(sound: UiSound) {
  if (sound === "type") {
    const now = performance.now();
    if (now - lastTypeSoundAt < 28) return;
    lastTypeSoundAt = now;
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  const play = () => {
    if (ctx.state !== "running") return;
    const now = ctx.currentTime;

    try {
      if (sound === "click") {
        // Compact tactile micro-tick (~24ms)
        playNoiseTick(ctx, noiseBuffer, now, 2300, 2.2, 0.014, 0.09);
        playBodyTick(ctx, now, 360, 140, 0.024, 0.075, "triangle");
      } else if (sound === "navClick") {
        // Crisp mechanical snap + warm woody pop + subtle upward harmonic chirp
        playNoiseTick(ctx, noiseBuffer, now, 1850, 2.1, 0.022, 0.1);
        playBodyTick(ctx, now, 310, 115, 0.048, 0.11, "triangle");
        playBodyTick(ctx, now + 0.014, 480, 690, 0.068, 0.042, "sine");
      } else if (sound === "type") {
        // Crisp light keycap tap (~16ms) with subtle pitch variation
        const pitch = 0.94 + Math.random() * 0.12;
        playNoiseTick(ctx, noiseBuffer, now, 3100 * pitch, 2.8, 0.011, 0.065);
        playBodyTick(ctx, now, 520 * pitch, 210 * pitch, 0.016, 0.04, "triangle");
      } else {
        // Tight latch + short upward confirm pop (~80ms total)
        playNoiseTick(ctx, noiseBuffer, now, 1950, 2.4, 0.016, 0.08);
        playBodyTick(ctx, now, 320, 150, 0.026, 0.07, "triangle");
        playBodyTick(ctx, now + 0.036, 660, 790, 0.044, 0.055, "sine");
        playBodyTick(ctx, now + 0.036, 1320, 1320, 0.03, 0.018, "sine");
      }
    } catch {
      // Audio is an optional enhancement; keep interactions working if playback fails.
    }
  };

  if (ctx.state === "running") {
    play();
  } else {
    ctx.resume().then(play).catch(() => {});
  }
}

/**
 * Plays an airy swoosh / pop synced to the traveling cloud indicator flying between navlinks.
 * Returns a cancel function so rapid clicks cleanly interrupt any previous flight sound.
 */
export function playCloudTravel(direction: CloudDirection): () => void {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== "running") return () => {};

  try {
    const { bus, track, cancel } = createCancelableBus(ctx);
    const now = ctx.currentTime;

    const scheduleWhoosh = (
      startAt: number,
      duration: number,
      fromFreq: number,
      toFreq: number,
      volume: number,
      q = 1.6
    ) => {
      if (!whooshBuffer) return;
      const source = ctx.createBufferSource();
      source.buffer = whooshBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(fromFreq, startAt);
      filter.frequency.exponentialRampToValueAtTime(toFreq, startAt + duration);
      filter.Q.setValueAtTime(q, startAt);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.linearRampToValueAtTime(volume, startAt + duration * 0.28);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      source.start(startAt);
      source.stop(startAt + duration + 0.02);
      track(source);
    };

    if (direction === "down") {
      // Brief upward anticipation pop, then airy falling swoosh
      track(playBodyTick(ctx, now, 280, 420, 0.06, 0.045, "sine", bus));
      scheduleWhoosh(now + 0.03, 0.28, 1250, 320, 0.14, 1.5);
      track(playBodyTick(ctx, now + 0.04, 460, 195, 0.26, 0.048, "sine", bus));
    } else if (direction === "up") {
      // Quick crouch tuck, then breezy curved upward swoosh synced to the arc
      track(playBodyTick(ctx, now, 175, 95, 0.075, 0.06, "triangle", bus));
      scheduleWhoosh(now + 0.08, 0.34, 420, 1950, 0.16, 1.8);
      track(playBodyTick(ctx, now + 0.09, 250, 610, 0.3, 0.052, "sine", bus));
    } else {
      // Light playful upward hop chirp
      scheduleWhoosh(now, 0.16, 700, 1300, 0.09, 2.0);
      track(playBodyTick(ctx, now, 310, 540, 0.14, 0.05, "sine", bus));
    }

    return cancel;
  } catch {
    return () => {};
  }
}

/**
 * Plays a silky curtain-glide swoosh + soft warm harmonic chime synced to each project image's clip-path reveal.
 * Steps subtly through a pentatonic interval across cards so scrolling feels musical and fresh.
 * Never calls ctx.resume() since reveals fire automatically on scroll.
 */
export function playProjectImageReveal(index = 0): () => void {
  const ctx = audioContext;
  if (!ctx || ctx.state !== "running") return () => {};

  try {
    const { bus, track, cancel } = createCancelableBus(ctx);
    const now = ctx.currentTime;
    const pentatonic = [1.0, 1.122, 1.26, 1.498, 1.682, 1.335, 1.189, 1.587];
    const pitch = pentatonic[index % pentatonic.length];

    // 1) Airy silk-curtain sweep synced to the smooth clip-path unveiling
    if (whooshBuffer) {
      const source = ctx.createBufferSource();
      source.buffer = whooshBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(240 * pitch, now);
      filter.frequency.exponentialRampToValueAtTime(980 * pitch, now + 0.26);
      filter.frequency.exponentialRampToValueAtTime(420 * pitch, now + 0.56);
      filter.Q.setValueAtTime(1.45, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.095, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      source.start(now);
      source.stop(now + 0.6);
      track(source);
    }

    // 2) Soft shutter-aperture cushion + warm glassy harmonic pluck as the frame locks in
    track(
      playBodyTick(ctx, now + 0.03, 210 * pitch, 145 * pitch, 0.18, 0.044, "triangle", bus)
    );
    track(
      playBodyTick(ctx, now + 0.09, 392 * pitch, 440 * pitch, 0.28, 0.032, "sine", bus)
    );
    track(
      playBodyTick(ctx, now + 0.11, 784 * pitch, 784 * pitch, 0.22, 0.013, "sine", bus)
    );

    return cancel;
  } catch {
    return () => {};
  }
}

/**
 * Plays a warm upward cloth/paper swoosh + soft low tonal swell for the hero portrait reveal.
 * Never calls ctx.resume() since hero entrance runs automatically after the preloader.
 */
export function playHeroImageReveal(): () => void {
  const ctx = audioContext;
  if (!ctx || ctx.state !== "running") return () => {};

  try {
    const { bus, track, cancel } = createCancelableBus(ctx);
    const now = ctx.currentTime;

    if (whooshBuffer) {
      const source = ctx.createBufferSource();
      source.buffer = whooshBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(260, now);
      filter.frequency.exponentialRampToValueAtTime(1080, now + 0.24);
      filter.frequency.exponentialRampToValueAtTime(520, now + 0.52);
      filter.Q.setValueAtTime(1.3, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.54);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      source.start(now);
      source.stop(now + 0.56);
      track(source);
    }

    // Gentle low-mid body swell giving the portrait weight as it rises into place
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(105, now);
    osc.frequency.exponentialRampToValueAtTime(165, now + 0.22);
    osc.frequency.exponentialRampToValueAtTime(125, now + 0.48);
    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(0.055, now + 0.1);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    osc.connect(oscGain);
    oscGain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.52);
    track(osc);

    return cancel;
  } catch {
    return () => {};
  }
}

/**
 * Plays a soft, rising tactile stamp synced to each hero display word revealing via SplitText.
 * Steps gently upward in pitch across the 4 words (HELLO, FRIEND, MEET, SAYEED).
 */
export function playHeroTextReveal(index: number): () => void {
  const ctx = audioContext;
  if (!ctx || ctx.state !== "running") return () => {};

  try {
    const { bus, track, cancel } = createCancelableBus(ctx);
    const now = ctx.currentTime;
    const pitchSteps = [1.0, 1.12, 1.24, 1.38];
    const pitch = pitchSteps[index] ?? 1.0;
    const isFinalWord = index === 3;

    // Subtle upward paper brush as the masked line lifts
    if (whooshBuffer) {
      const source = ctx.createBufferSource();
      source.buffer = whooshBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(520 * pitch, now);
      filter.frequency.exponentialRampToValueAtTime(1450 * pitch, now + 0.14);
      filter.Q.setValueAtTime(2.0, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.058, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      source.start(now);
      source.stop(now + 0.19);
      track(source);
    }

    // Warm soft tonal thump landing cleanly as the word enters
    track(
      playBodyTick(
        ctx,
        now,
        215 * pitch,
        130 * pitch,
        isFinalWord ? 0.14 : 0.11,
        isFinalWord ? 0.072 : 0.055,
        "triangle",
        bus
      )
    );
    // Faint airy chime on the final word (SAYEED) to hand off to the typewriter
    if (isFinalWord) {
      track(playBodyTick(ctx, now + 0.02, 520, 620, 0.16, 0.028, "sine", bus));
    }

    return cancel;
  } catch {
    return () => {};
  }
}

type StickerSoundKind = "paper" | "soft" | "pop" | "sparkle";

/**
 * Plays a choreographed dual-pulse swoosh synced to the desktop circle-wipe menu open animation:
 * initial swell (0s) -> brief recoil tuck (0.52s) -> full open bloom (0.96s) -> cloud pop (1.32s).
 */
export function playMenuOpen(): () => void {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== "running") return () => {};

  try {
    const { bus, track, cancel } = createCancelableBus(ctx);
    const now = ctx.currentTime;

    const scheduleSwoosh = (
      startAt: number,
      duration: number,
      fromFreq: number,
      peakFreq: number,
      toFreq: number,
      volume: number,
      q = 1.4
    ) => {
      if (!whooshBuffer) return;
      const source = ctx.createBufferSource();
      source.buffer = whooshBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(fromFreq, startAt);
      filter.frequency.exponentialRampToValueAtTime(peakFreq, startAt + duration * 0.52);
      filter.frequency.exponentialRampToValueAtTime(toFreq, startAt + duration);
      filter.Q.setValueAtTime(q, startAt);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.linearRampToValueAtTime(volume, startAt + duration * 0.28);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      source.start(startAt);
      source.stop(startAt + duration + 0.02);
      track(source);
    };

    // 1) Initial gentle swell (0.00s -> 0.42s)
    scheduleSwoosh(now, 0.4, 210, 680, 480, 0.13, 1.35);
    track(playBodyTick(ctx, now, 100, 150, 0.34, 0.048, "sine", bus));

    // 2) Smooth recoil shrink pulse (0.52s -> 0.88s)
    scheduleSwoosh(now + 0.52, 0.34, 620, 400, 250, 0.09, 1.5);
    track(playBodyTick(ctx, now + 0.52, 150, 98, 0.28, 0.04, "sine", bus));

    // 3) Full open bloom (0.96s -> 1.68s)
    scheduleSwoosh(now + 0.96, 0.68, 260, 1180, 620, 0.16, 1.25);
    track(playBodyTick(ctx, now + 0.96, 112, 185, 0.5, 0.056, "sine", bus));

    // 4) Soft pop as the active cloud appears (1.32s)
    track(playBodyTick(ctx, now + 1.32, 310, 520, 0.11, 0.036, "sine", bus));
    track(playNoiseTick(ctx, noiseBuffer, now + 1.32, 1550, 2.1, 0.02, 0.028, bus));

    return cancel;
  } catch {
    return () => {};
  }
}

/**
 * Plays a smooth descending collapse swoosh + soft seal thump synced to the desktop menu close wipe.
 */
export function playMenuClose(): () => void {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== "running") return () => {};

  try {
    const { bus, track, cancel } = createCancelableBus(ctx);
    const now = ctx.currentTime;

    if (whooshBuffer) {
      const source = ctx.createBufferSource();
      source.buffer = whooshBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1120, now + 0.08);
      filter.frequency.exponentialRampToValueAtTime(220, now + 0.64);
      filter.Q.setValueAtTime(1.4, now + 0.08);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now + 0.08);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.24);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.66);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      source.start(now + 0.08);
      source.stop(now + 0.68);
      track(source);
    }

    // Gentle closing seal as the circle collapses into the button (~0.52s)
    track(playBodyTick(ctx, now + 0.12, 240, 120, 0.4, 0.042, "sine", bus));
    track(playBodyTick(ctx, now + 0.5, 175, 82, 0.12, 0.055, "triangle", bus));
    track(playNoiseTick(ctx, noiseBuffer, now + 0.5, 1200, 1.9, 0.022, 0.04, bus));

    return cancel;
  } catch {
    return () => {};
  }
}

/**
 * Plays a gentle warm ink-on-paper sweep as the handwritten quote & author reveal.
 * Never calls ctx.resume() since it fires on scroll.
 */
export function playQuoteReveal(): () => void {
  const ctx = audioContext;
  if (!ctx || ctx.state !== "running") return () => {};

  try {
    const { bus, track, cancel } = createCancelableBus(ctx);
    const now = ctx.currentTime;

    if (whooshBuffer) {
      const source = ctx.createBufferSource();
      source.buffer = whooshBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(340, now);
      filter.frequency.exponentialRampToValueAtTime(1180, now + 0.34);
      filter.Q.setValueAtTime(1.5, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      source.start(now);
      source.stop(now + 0.46);
      track(source);
    }

    track(playBodyTick(ctx, now, 185, 125, 0.16, 0.04, "sine", bus));
    return cancel;
  } catch {
    return () => {};
  }
}

/**
 * Plays a tactile collage sticker reveal sound matched to each sticker's personality.
 * Never calls ctx.resume() since sticker reveals fire automatically on scroll.
 */
export function playStickerSlap(kind: StickerSoundKind, index = 0) {
  const ctx = audioContext;
  if (!ctx || ctx.state !== "running") return;

  try {
    const now = ctx.currentTime;
    const pitch = 0.94 + (index % 4) * 0.06;

    if (kind === "soft") {
      // Airy vintage cloud settle puff
      if (whooshBuffer) {
        const source = ctx.createBufferSource();
        source.buffer = whooshBuffer;

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(620 * pitch, now);
        filter.frequency.exponentialRampToValueAtTime(1250 * pitch, now + 0.18);
        filter.Q.setValueAtTime(1.4, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.075, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        source.start(now);
        source.stop(now + 0.24);
      }
      playBodyTick(ctx, now + 0.02, 165 * pitch, 210 * pitch, 0.1, 0.032, "sine");
    } else if (kind === "pop") {
      // Energetic comic sticker slap + crisp upward pop (exclamation marks)
      playNoiseTick(ctx, noiseBuffer, now, 2200 * pitch, 2.2, 0.022, 0.09);
      playBodyTick(ctx, now, 240 * pitch, 460 * pitch, 0.055, 0.068, "triangle");
      playBodyTick(ctx, now + 0.045, 420 * pitch, 230 * pitch, 0.055, 0.042, "sine");
    } else if (kind === "sparkle") {
      // Papery stick down + gentle warm chime (star sticker)
      playNoiseTick(ctx, noiseBuffer, now, 1800 * pitch, 2.0, 0.018, 0.065);
      playBodyTick(ctx, now, 210 * pitch, 145 * pitch, 0.06, 0.05, "triangle");
      playBodyTick(ctx, now + 0.02, 660 * pitch, 880 * pitch, 0.16, 0.036, "sine");
      playBodyTick(ctx, now + 0.05, 1320 * pitch, 1320 * pitch, 0.12, 0.014, "sine");
    } else {
      // Crisp torn-paper slap down (flowers & arrows)
      playNoiseTick(ctx, noiseBuffer, now, 1550 * pitch, 1.8, 0.024, 0.085);
      playBodyTick(ctx, now, 195 * pitch, 118 * pitch, 0.075, 0.065, "triangle");
    }
  } catch {
    // Audio is an optional enhancement
  }
}

/**
 * Plays a delicate airy pop for the small decorative clouds drifting into place around the portrait.
 */
export function playHeroCloudPop(index: number) {
  const ctx = audioContext;
  if (!ctx || ctx.state !== "running") return;

  try {
    const now = ctx.currentTime;
    const pitch = 1 + index * 0.14;
    playBodyTick(ctx, now, 340 * pitch, 520 * pitch, 0.075, 0.022, "sine");
    playNoiseTick(ctx, noiseBuffer, now, 1600 * pitch, 2.2, 0.018, 0.018);
  } catch {
    // Audio is an optional enhancement
  }
}

/**
 * Plays a soft mechanical typewriter tap synced to automated character-by-character reveals.
 * Differentiates letters, spaces, and punctuation without calling ctx.resume() inside timers.
 */
export function playTypewriterTick(char: string) {
  const nowMs = performance.now();
  if (nowMs - lastTypeSoundAt < 24) return;
  lastTypeSoundAt = nowMs;

  const ctx = audioContext;
  if (!ctx || ctx.state !== "running") return;

  try {
    const now = ctx.currentTime;
    const pitch = 0.92 + Math.random() * 0.16;

    if (char === " ") {
      // Soft lower spacebar thump
      playNoiseTick(ctx, noiseBuffer, now, 1650 * pitch, 2.0, 0.014, 0.032);
      playBodyTick(ctx, now, 280 * pitch, 125 * pitch, 0.02, 0.028, "triangle");
    } else if (char === "/") {
      // Slightly brighter punctuation clink
      playNoiseTick(ctx, noiseBuffer, now, 3450 * pitch, 3.0, 0.014, 0.055);
      playBodyTick(ctx, now, 610 * pitch, 240 * pitch, 0.02, 0.036, "triangle");
    } else {
      // Crisp, subtle keycap tap per character
      playNoiseTick(ctx, noiseBuffer, now, 2950 * pitch, 2.9, 0.01, 0.048);
      playBodyTick(ctx, now, 500 * pitch, 200 * pitch, 0.015, 0.03, "triangle");
    }
  } catch {
    // Audio is an optional enhancement
  }
}

/**
 * Plays a soft cushioned cloud landing/bounce pop scaled by impact strength (0..1).
 */
export function playCloudBounce(strength = 0.7) {
  const ctx = audioContext;
  if (!ctx || ctx.state !== "running") return;

  try {
    const now = ctx.currentTime;
    const s = Math.max(0.18, Math.min(strength, 1));
    const baseFreq = 165 + s * 65;

    playBodyTick(ctx, now, baseFreq, baseFreq * 0.56, 0.075 + s * 0.035, 0.085 * s, "sine");
    playNoiseTick(ctx, noiseBuffer, now, 780 + s * 360, 1.8, 0.022, 0.045 * s);
  } catch {
    // Audio is an optional enhancement
  }
}
