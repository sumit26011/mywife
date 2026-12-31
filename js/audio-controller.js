/* =====================================================================
   ROMANTIC AUDIO CONTROLLER & EXACT MEDIA SYNCHRONIZATION ENGINE
   ---------------------------------------------------------------------
   Exact Behavior:
   • Original built-in Web Audio API romantic piano + strings instrumental
     plays seamlessly when no custom assets/bg-music.mp3 is supplied.
   • Starting personal voice recording OR personal video pauses BG music.
   • Manually pausing voice recording OR video resumes BG music (only if
     the user hasn't turned the music toggle OFF).
   • Finishing voice recording OR video restarts BG music FROM BEGINNING.
   • Switching directly between video ↔ voice recording cleanly pauses the
     previous foreground track without letting BG music sneak in between.
   • Never allows BG music, video, and voice recording to overlap.
   • Handles browser autoplay blocking with a graceful prompt button.
   ===================================================================== */

(function () {
  'use strict';

  /**
   * Lush, original royalty-free romantic instrumental synthesizer in F major
   * (Felt piano arpeggios + warm sustained strings pad + delicate celesta sparkle)
   */
  class RomanticSynthEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.reverbNode = null;
      this.isPlaying = false;
      this.stepIndex = 0;
      this.timerId = null;
      this.targetVolume = 0.42;

      // Chord progression: Fmaj7 -> Dm7 -> Bbmaj7 -> Csus4/C (warm, emotional, dreamy)
      this.progression = [
        { bass: 174.61, pad: [261.63, 329.63, 392.0], arp: [349.23, 440.0, 523.25, 659.25, 523.25, 440.0, 659.25, 587.33] },
        { bass: 146.83, pad: [220.0, 261.63, 349.23], arp: [293.66, 349.23, 440.0, 523.25, 440.0, 349.23, 523.25, 440.0] },
        { bass: 116.54, pad: [233.08, 293.66, 349.23], arp: [233.08, 349.23, 440.0, 587.33, 523.25, 440.0, 349.23, 440.0] },
        { bass: 130.81, pad: [196.0, 261.63, 329.63], arp: [261.63, 329.63, 392.0, 523.25, 587.33, 523.25, 440.0, 392.0] },
        { bass: 174.61, pad: [220.0, 261.63, 329.63], arp: [349.23, 440.0, 523.25, 698.46, 659.25, 523.25, 440.0, 523.25] },
        { bass: 164.81, pad: [246.94, 329.63, 392.0], arp: [329.63, 392.0, 493.88, 659.25, 587.33, 493.88, 392.0, 440.0] },
        { bass: 146.83, pad: [220.0, 293.66, 349.23], arp: [293.66, 349.23, 440.0, 587.33, 523.25, 440.0, 349.23, 293.66] },
        { bass: 130.81, pad: [233.08, 293.66, 392.0], arp: [261.63, 349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 392.0] }
      ];
      this.melody = [
        [698.46, 659.25], [587.33, 523.25], [523.25, 587.33], [659.25, 523.25],
        [783.99, 698.46], [659.25, 587.33], [523.25, 440.0], [587.33, 523.25]
      ];
    }

    ensureContext() {
      if (this.ctx) return this.ctx;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      // Gentle warm low-pass filter so the sound feels dreamy & intimate
      const warmFilter = this.ctx.createBiquadFilter();
      warmFilter.type = 'lowpass';
      warmFilter.frequency.value = 2600;
      warmFilter.Q.value = 0.5;

      // Algorithmic lush hall reverb impulse
      this.reverbNode = this.createReverb(2.6, 2.2);
      const dryGain = this.ctx.createGain();
      const wetGain = this.ctx.createGain();
      dryGain.gain.value = 0.68;
      wetGain.gain.value = 0.42;

      this.masterGain.connect(warmFilter);
      warmFilter.connect(dryGain);
      warmFilter.connect(this.reverbNode);
      this.reverbNode.connect(wetGain);
      dryGain.connect(this.ctx.destination);
      wetGain.connect(this.ctx.destination);
      return this.ctx;
    }

    createReverb(duration, decay) {
      const rate = this.ctx.sampleRate;
      const length = Math.floor(rate * duration);
      const impulse = this.ctx.createBuffer(2, length, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
        }
      }
      const convolver = this.ctx.createConvolver();
      convolver.buffer = impulse;
      return convolver;
    }

    playPianoNote(freq, startTime, dur, velocity) {
      if (!this.ctx || !this.masterGain) return;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const env = this.ctx.createGain();

      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 2, startTime);

      const g2 = this.ctx.createGain();
      g2.gain.value = 0.14;

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(velocity, startTime + 0.025);
      env.gain.exponentialRampToValueAtTime(velocity * 0.35, startTime + 0.45);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

      osc1.connect(env);
      osc2.connect(g2);
      g2.connect(env);
      env.connect(this.masterGain);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + dur + 0.08);
      osc2.stop(startTime + dur + 0.08);
    }

    playPadChord(freqs, bassFreq, startTime, dur) {
      if (!this.ctx || !this.masterGain) return;
      const padEnv = this.ctx.createGain();
      padEnv.gain.setValueAtTime(0.0001, startTime);
      padEnv.gain.linearRampToValueAtTime(0.11, startTime + 0.9);
      padEnv.gain.setValueAtTime(0.1, startTime + dur - 1.1);
      padEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + dur + 0.3);

      const allFreqs = [bassFreq, ...freqs];
      allFreqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, startTime);
        const detuneAmt = idx === 0 ? 0 : (idx % 2 === 0 ? 4 : -4);
        osc.detune.setValueAtTime(detuneAmt, startTime);
        const g = this.ctx.createGain();
        g.gain.value = idx === 0 ? 0.52 : 0.22;
        osc.connect(g);
        g.connect(padEnv);
        osc.start(startTime);
        osc.stop(startTime + dur + 0.4);
      });
      padEnv.connect(this.masterGain);
    }

    scheduleBar() {
      if (!this.isPlaying || !this.ctx) return;
      const now = this.ctx.currentTime + 0.04;
      const barIdx = this.stepIndex % this.progression.length;
      const chord = this.progression[barIdx];
      const beatDur = 0.52; // ~115 eighth-note flow, gentle romantic ballad feel
      const barDur = beatDur * 8;

      this.playPadChord(chord.pad, chord.bass, now, barDur);

      chord.arp.forEach((note, i) => {
        const vel = i === 0 ? 0.22 : (i % 2 === 0 ? 0.14 : 0.1);
        this.playPianoNote(note, now + i * beatDur, 1.9, vel);
      });

      // Soft celesta/bell melody touches
      const mel = this.melody[barIdx];
      this.playPianoNote(mel[0], now + beatDur * 1, 2.2, 0.09);
      this.playPianoNote(mel[1], now + beatDur * 5, 2.4, 0.085);

      this.stepIndex++;
      this.timerId = window.setTimeout(() => this.scheduleBar(), (barDur - 0.04) * 1000);
    }

    async play(restart = false) {
      const ctx = this.ensureContext();
      if (!ctx) return false;
      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch (err) {
          return false;
        }
      }
      if (ctx.state !== 'running') return false;

      if (restart) {
        this.stepIndex = 0;
        if (this.timerId) {
          clearTimeout(this.timerId);
          this.timerId = null;
        }
      }

      if (this.isPlaying && !restart) {
        this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
        this.masterGain.gain.linearRampToValueAtTime(this.targetVolume, ctx.currentTime + 0.5);
        return true;
      }

      this.isPlaying = true;
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(this.targetVolume, ctx.currentTime + 0.75);
      this.scheduleBar();
      return true;
    }

    pause() {
      this.isPlaying = false;
      if (this.timerId) {
        clearTimeout(this.timerId);
        this.timerId = null;
      }
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      }
    }
  }

  /**
   * Main Synchronization Controller
   */
  class RomanticAudioController {
    constructor(bgAudioEl, uiCallbacks = {}) {
      this.bgAudio = bgAudioEl;
      this.synth = new RomanticSynthEngine();
      // Default straight to the wired <audio src="assets/bg-music.mp3"> if present
      this.useCustomBg = Boolean(bgAudioEl && bgAudioEl.getAttribute('src'));
      this.userWantsBg = true;  // true unless user explicitly toggles music OFF
      this.bgPlaying = false;
      this.activeForeground = null; // null | 'video' | 'voice'
      this.switchingForeground = false;
      this.autoplayBlocked = false;
      this.pausedByMedia = false;
      this.playBgToken = 0;

      this.ui = uiCallbacks; // { onStateChange(state), onToast(msg), onAutoplayBlocked(bool) }
      this.registered = {
        video: null, // { pause() }
        voice: null  // { pause() }
      };

      if (this.bgAudio) {
        this.bgAudio.volume = 0.52;
        this.bgAudio.loop = true;
        // Graceful fallback to original built-in instrumental only if custom file fails to load
        this.bgAudio.addEventListener('error', () => {
          this.useCustomBg = false;
          if (this.ui.onBgSourceChange) {
            this.ui.onBgSourceChange('Original built-in piano & strings (fallback)');
          }
        });
      }
    }

    setCustomBgSource(src, label) {
      if (!this.bgAudio) return;
      const wasPlaying = this.bgPlaying;
      this.synth.pause();
      this.bgAudio.src = src;
      this.bgAudio.load();
      this.useCustomBg = true;
      if (this.ui.onBgSourceChange) this.ui.onBgSourceChange(label || 'Custom song');
      if (wasPlaying && !this.activeForeground && this.userWantsBg) {
        this.playBg(false);
      }
    }

    probeDefaultBg(src) {
      if (!this.bgAudio) return;
      const probe = new Audio();
      probe.preload = 'metadata';
      probe.onloadedmetadata = () => {
        // Only switch to file if user hasn't uploaded another custom bg already
        if (!this.useCustomBg) {
          this.setCustomBgSource(src, 'assets/bg-music.mp3');
        }
      };
      probe.onerror = () => {
        // Quietly keep built-in romantic piano & strings instrumental
        this.useCustomBg = false;
      };
      probe.src = src;
    }

    registerForeground(type, pauseFn) {
      this.registered[type] = { pause: pauseFn };
    }

    async playBg(restart = false) {
      if (!this.userWantsBg || this.activeForeground) return false;
      const token = ++this.playBgToken;

      if (this.useCustomBg && this.bgAudio && this.bgAudio.src) {
        try {
          if (restart) this.bgAudio.currentTime = 0;
          await this.bgAudio.play();
          if (token !== this.playBgToken || this.activeForeground || !this.userWantsBg) {
            this.bgAudio.pause();
            return false;
          }
          this.bgPlaying = true;
          this.pausedByMedia = false;
          this.autoplayBlocked = false;
          this.emitState();
          if (this.ui.onAutoplayBlocked) this.ui.onAutoplayBlocked(false);
          return true;
        } catch (err) {
          if (token !== this.playBgToken) return false;
          this.bgPlaying = false;
          this.autoplayBlocked = true;
          this.emitState();
          if (this.ui.onAutoplayBlocked) this.ui.onAutoplayBlocked(true);
          return false;
        }
      }

      // Built-in Web Audio romantic instrumental
      const ok = await this.synth.play(restart);
      if (token !== this.playBgToken || this.activeForeground || !this.userWantsBg) {
        this.synth.pause();
        return false;
      }
      if (ok) {
        this.bgPlaying = true;
        this.pausedByMedia = false;
        this.autoplayBlocked = false;
        this.emitState();
        if (this.ui.onAutoplayBlocked) this.ui.onAutoplayBlocked(false);
        return true;
      }

      this.bgPlaying = false;
      this.autoplayBlocked = true;
      this.emitState();
      if (this.ui.onAutoplayBlocked) this.ui.onAutoplayBlocked(true);
      return false;
    }

    pauseBg(byMedia = false) {
      this.playBgToken++;
      if (this.useCustomBg && this.bgAudio) {
        this.bgAudio.pause();
      }
      this.synth.pause();
      this.bgPlaying = false;
      this.pausedByMedia = byMedia;
      this.emitState();
    }

    async toggleBg() {
      if (this.bgPlaying) {
        this.userWantsBg = false;
        this.pauseBg(false);
        this.toast('Background music paused');
      } else {
        this.userWantsBg = true;
        // If foreground media is playing, pause it so two tracks NEVER play simultaneously
        if (this.activeForeground) {
          const prev = this.activeForeground;
          this.activeForeground = null;
          if (this.registered[prev]) {
            this.switchingForeground = true;
            this.registered[prev].pause();
            this.switchingForeground = false;
          }
        }
        const ok = await this.playBg(false);
        if (ok) this.toast('Playing romantic music ❤️');
      }
    }

    /**
     * Called right when personal 'video' or 'voice' starts playing
     */
    onForegroundPlay(type) {
      const other = type === 'video' ? 'voice' : 'video';

      // Cleanly switch if the other foreground media was active
      if (this.activeForeground === other && this.registered[other]) {
        this.switchingForeground = true;
        this.registered[other].pause();
        this.switchingForeground = false;
      }

      this.activeForeground = type;

      // Always pause background music while foreground plays
      if (this.bgPlaying) {
        this.pauseBg(true);
        this.toast(type === 'video'
          ? 'Music paused for our video 🎬'
          : 'Music paused so you can hear my heart 🎧');
      } else if (this.userWantsBg) {
        this.pausedByMedia = true;
        this.emitState();
      }
    }

    /**
     * Called when 'video' or 'voice' is manually paused (NOT ended, NOT switching)
     */
    onForegroundPause(type) {
      if (this.switchingForeground) return;
      if (this.activeForeground !== type) return;
      this.activeForeground = null;

      if (this.userWantsBg) {
        this.playBg(false);
        this.toast('Background music resumed ♪');
      } else {
        this.pausedByMedia = false;
        this.emitState();
      }
    }

    /**
     * Called when 'video' or 'voice' finishes playing completely
     */
    onForegroundEnded(type) {
      if (this.activeForeground === type) {
        this.activeForeground = null;
      }
      if (this.userWantsBg) {
        this.playBg(true); // Exact requirement: restart from the beginning!
        this.toast('Restarting our song from the beginning ❤️');
      } else {
        this.pausedByMedia = false;
        this.emitState();
      }
    }

    toast(message) {
      if (this.ui.onToast) this.ui.onToast(message);
    }

    emitState() {
      if (this.ui.onStateChange) {
        this.ui.onStateChange({
          isPlaying: this.bgPlaying,
          userWantsBg: this.userWantsBg,
          pausedByMedia: this.pausedByMedia,
          activeForeground: this.activeForeground,
          useCustomBg: this.useCustomBg
        });
      }
    }
  }

  window.RomanticAudioController = RomanticAudioController;
})();
