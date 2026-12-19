// =============================================================================
// Wavellite Real-Time WebAudio Stereo PCM Ring Streamer (`AudioWorklet`)
// =============================================================================
// Pulls stereo Float32 PCM frames directly from the Sandbox Runner Worker via
// a lock-free `SharedArrayBuffer` ring (`audioSab`, 65,536 stereo frames) on
// the dedicated WebAudio rendering thread with zero `postMessage` copies,
// automatic linear resampling when hardware `sampleRate !== 44100`, and smooth
// exponential de-click ramping on stream underruns.
// =============================================================================
'use strict';

const AUDIO_WRITE_FRAME = 0;
const AUDIO_READ_FRAME = 1;
const AUDIO_SAMPLE_RATE = 2;
const AUDIO_WORKLET_ACTIVE = 3;
const AUDIO_UNDERRUNS = 4;
const AUDIO_STREAM_OPEN = 5;
const AUDIO_PUSHED_FRAMES = 6;
const AUDIO_CONSUMED_FRAMES = 7;
const AUDIO_PUSHED_PEAK_Q15 = 8;
const AUDIO_OUTPUT_PEAK_Q15 = 9;
const AUDIO_HEARTBEAT_QUANTUM = 10;

const AUDIO_HEADER_BYTES = 64;
const AUDIO_RING_FRAMES = 65536;
const AUDIO_RING_MASK = 65535;

class WavelliteAudioProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.ctrl = null;
    this.ring = null;
    this.readFrac = 0.0;
    this.lastL = 0.0;
    this.lastR = 0.0;
    this.newlyAttached = false;

    this.port.onmessage = (ev) => {
      const msg = ev.data || {};
      if (msg.type === 'audio-sab' && msg.audioSab) {
        try {
          this.ctrl = new Int32Array(msg.audioSab, 0, 16);
          this.ring = new Float32Array(msg.audioSab, AUDIO_HEADER_BYTES, AUDIO_RING_FRAMES * 2);
          this.readFrac = 0.0;
          this.lastL = 0.0;
          this.lastR = 0.0;
          this.newlyAttached = true;
        } catch (_) {
          this.ctrl = null;
          this.ring = null;
        }
      } else if (msg.type === 'detach') {
        if (this.ctrl) {
          try {
            Atomics.store(this.ctrl, AUDIO_WORKLET_ACTIVE, 0);
          } catch (_) {}
        }
        this.ctrl = null;
        this.ring = null;
        this.readFrac = 0.0;
        this.lastL = 0.0;
        this.lastR = 0.0;
      }
    };
  }

  process(_inputs, outputs) {
    const out = outputs && outputs[0];
    if (!out || out.length === 0) return true;
    const left = out[0];
    const right = out.length > 1 ? out[1] : left;
    if (!left) return true;
    const n = left.length;

    const ctrl = this.ctrl;
    const ring = this.ring;
    if (!ctrl || !ring) {
      left.fill(0);
      if (right !== left) right.fill(0);
      return true;
    }

    Atomics.store(ctrl, AUDIO_WORKLET_ACTIVE, 1);
    Atomics.add(ctrl, AUDIO_HEARTBEAT_QUANTUM, 1);

    const w = Atomics.load(ctrl, AUDIO_WRITE_FRAME);
    let r = Atomics.load(ctrl, AUDIO_READ_FRAME);

    if (this.newlyAttached) {
      this.newlyAttached = false;
      if (w - r > 12288) {
        r = w - 4096;
        Atomics.store(ctrl, AUDIO_READ_FRAME, r);
      }
      this.readFrac = 0.0;
    }

    if (r > w) {
      r = w;
      Atomics.store(ctrl, AUDIO_READ_FRAME, r);
    }

    const avail = w - r;
    const rawSrcRate = Atomics.load(ctrl, AUDIO_SAMPLE_RATE);
    const srcRate = rawSrcRate > 4000 ? rawSrcRate : 44100;
    const outRate = typeof sampleRate === 'number' && sampleRate > 4000 ? sampleRate : 44100;

    let peakAbs = 0.0;
    let consumedSrc = 0;
    let underran = false;

    if (srcRate === outRate) {
      const toCopy = avail < n ? avail : n;
      for (let i = 0; i < toCopy; i++) {
        const idx = ((r + i) & AUDIO_RING_MASK) * 2;
        const sL = ring[idx];
        const sR = ring[idx + 1];
        left[i] = sL;
        if (right !== left) right[i] = sR;
        const aL = sL < 0 ? -sL : sL;
        const aR = sR < 0 ? -sR : sR;
        if (aL > peakAbs) peakAbs = aL;
        if (aR > peakAbs) peakAbs = aR;
      }
      if (toCopy > 0) {
        this.lastL = left[toCopy - 1];
        this.lastR = right[toCopy - 1];
        r += toCopy;
        consumedSrc = toCopy;
      }
      if (toCopy < n) {
        if (Atomics.load(ctrl, AUDIO_STREAM_OPEN) === 1) {
          underran = true;
        }
        for (let i = toCopy; i < n; i++) {
          this.lastL *= 0.85;
          this.lastR *= 0.85;
          if (this.lastL > -1e-5 && this.lastL < 1e-5) this.lastL = 0.0;
          if (this.lastR > -1e-5 && this.lastR < 1e-5) this.lastR = 0.0;
          left[i] = this.lastL;
          if (right !== left) right[i] = this.lastR;
        }
      }
    } else {
      const step = srcRate / outRate;
      let frac = this.readFrac;
      const rStart = r;
      for (let i = 0; i < n; i++) {
        const curAvail = w - r;
        if (curAvail <= 0) {
          if (Atomics.load(ctrl, AUDIO_STREAM_OPEN) === 1) {
            underran = true;
          }
          this.lastL *= 0.85;
          this.lastR *= 0.85;
          if (this.lastL > -1e-5 && this.lastL < 1e-5) this.lastL = 0.0;
          if (this.lastR > -1e-5 && this.lastR < 1e-5) this.lastR = 0.0;
          left[i] = this.lastL;
          if (right !== left) right[i] = this.lastR;
          continue;
        }
        const idx0 = (r & AUDIO_RING_MASK) * 2;
        const idx1 = ((curAvail > 1 ? r + 1 : r) & AUDIO_RING_MASK) * 2;
        const sL = ring[idx0] + (ring[idx1] - ring[idx0]) * frac;
        const sR = ring[idx0 + 1] + (ring[idx1 + 1] - ring[idx0 + 1]) * frac;
        left[i] = sL;
        if (right !== left) right[i] = sR;
        this.lastL = sL;
        this.lastR = sR;
        const aL = sL < 0 ? -sL : sL;
        const aR = sR < 0 ? -sR : sR;
        if (aL > peakAbs) peakAbs = aL;
        if (aR > peakAbs) peakAbs = aR;
        frac += step;
        while (frac >= 1.0 && r < w) {
          frac -= 1.0;
          r++;
        }
      }
      this.readFrac = frac;
      consumedSrc = r - rStart;
    }

    if (consumedSrc > 0) {
      Atomics.store(ctrl, AUDIO_READ_FRAME, r);
      Atomics.add(ctrl, AUDIO_CONSUMED_FRAMES, consumedSrc);
    }
    if (underran) {
      Atomics.add(ctrl, AUDIO_UNDERRUNS, 1);
    }
    if (peakAbs > 0) {
      const peakQ15 = Math.min(32767, Math.round(peakAbs * 32767));
      const prevPeak = Atomics.load(ctrl, AUDIO_OUTPUT_PEAK_Q15);
      if (peakQ15 > prevPeak) {
        Atomics.store(ctrl, AUDIO_OUTPUT_PEAK_Q15, peakQ15);
      }
    }

    return true;
  }
}

registerProcessor('wavellite-audio-processor', WavelliteAudioProcessor);
