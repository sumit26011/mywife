/* =====================================================================
   FOR MY MADHU, MY CUTIPIE — MAIN INTERACTIVE EXPERIENCE
   ===================================================================== */

(function () {
  'use strict';

  // Easy permanent file paths inside assets/ folder
  const MEDIA_CONFIG = {
    videoSrc: 'assets/our-video.mp4#t=2',
    voiceSrc: 'assets/voice-recording.wav',
    bgMusicSrc: 'assets/bg-music.mp3'
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  // Toast helper
  let toastTimer = null;
  function showToast(msg) {
    const el = $('#sync-toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 3200);
  }

  // -------------------------------------------------------------------
  // 1. CANVAS EFFECTS
  // -------------------------------------------------------------------
  const ambient = new window.AmbientCanvas($('#ambient-canvas'));
  const fireworksSection = $('#new-year');
  const fireworks = fireworksSection
    ? new window.FireworksCanvas($('#fireworks-canvas'), fireworksSection)
    : null;

  // -------------------------------------------------------------------
  // 2. AUDIO CONTROLLER (Exact Sync Between BG Music, Video & Voice)
  // -------------------------------------------------------------------
  const musicToggleBtn = $('#music-toggle-btn');
  const musicToggleLabel = $('#music-toggle-label');
  const autoplayPrompt = $('#autoplay-prompt');
  const autoplayPlayBtn = $('#autoplay-play-btn');
  const drawerBgStatus = $('#drawer-bg-status');

  const audioCtrl = new window.RomanticAudioController($('#bg-music-audio'), {
    onStateChange(state) {
      musicToggleBtn.classList.toggle('is-playing', state.isPlaying);
      musicToggleBtn.classList.toggle('is-paused-by-media', state.pausedByMedia && state.userWantsBg);
      musicToggleBtn.setAttribute('aria-pressed', String(state.isPlaying));

      if (state.isPlaying) {
        musicToggleLabel.textContent = 'Music On';
      } else if (state.pausedByMedia && state.userWantsBg) {
        musicToggleLabel.textContent = 'Paused for You';
      } else {
        musicToggleLabel.textContent = 'Music Off';
      }
    },
    onAutoplayBlocked(blocked) {
      autoplayPrompt.hidden = !blocked;
    },
    onBgSourceChange(label) {
      if (drawerBgStatus) drawerBgStatus.textContent = `Active: ${label}`;
    },
    onToast: showToast
  });

  // Default bg-music.mp3 is wired straight into <audio id="bg-music-audio">
  // (audio-controller.js falls back cleanly to the built-in synth if missing)
  if (!audioCtrl.useCustomBg) {
    audioCtrl.probeDefaultBg(MEDIA_CONFIG.bgMusicSrc);
  }

  musicToggleBtn.addEventListener('click', () => audioCtrl.toggleBg());
  autoplayPlayBtn.addEventListener('click', () => {
    audioCtrl.userWantsBg = true;
    audioCtrl.playBg(false);
  });

  // -------------------------------------------------------------------
  // 3. OPENING WELCOME SCREEN & MAGICAL REVEAL
  // -------------------------------------------------------------------
  const welcomeScreen = $('#welcome-screen');
  const openWorldBtn = $('#open-world-btn');
  const portal = $('#portal-transition');

  openWorldBtn.addEventListener('click', async () => {
    const rect = openWorldBtn.getBoundingClientRect();
    ambient.burstHearts(rect.left + rect.width / 2, rect.top + rect.height / 2, 42);

    portal.classList.add('is-playing');
    welcomeScreen.classList.add('is-hidden');
    document.body.classList.remove('is-locked');

    // Attempt to start romantic music inside user click gesture
    await audioCtrl.playBg(true);

    setTimeout(() => {
      welcomeScreen.style.display = 'none';
      portal.classList.remove('is-playing');
      // Kick off initial reveals cleanly
      window.scrollTo({ top: 0, behavior: 'auto' });
      triggerInitialReveals();
    }, 850);
  });

  // -------------------------------------------------------------------
  // 4. SCROLL REVEALS, HEADER STATE & CHAPTER NAVIGATION
  // -------------------------------------------------------------------
  const siteHeader = $('#site-header');
  window.addEventListener('scroll', () => {
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 40);
  }, { passive: true });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );

  $$('.reveal').forEach((el) => revealObserver.observe(el));

  function triggerInitialReveals() {
    $$('#inspiration .reveal').forEach((el) => el.classList.add('is-visible'));
  }

  // Active chapter rail dot tracking
  const chapterDots = $$('.chapter-dot');
  const chapters = $$('main .chapter');
  const chapterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          chapterDots.forEach((dot) => {
            dot.classList.toggle('is-active', dot.dataset.chapter === id);
          });
        }
      });
    },
    { threshold: 0.35 }
  );
  chapters.forEach((ch) => chapterObserver.observe(ch));

  // Mobile nav drawer
  const mobileNavBtn = $('#mobile-nav-btn');
  const mobileNavPanel = $('#mobile-nav-panel');
  const mobileNavClose = $('#mobile-nav-close');

  function closeMobileNav() {
    mobileNavPanel.hidden = true;
    mobileNavBtn.setAttribute('aria-expanded', 'false');
  }

  mobileNavBtn.addEventListener('click', () => {
    mobileNavPanel.hidden = false;
    mobileNavBtn.setAttribute('aria-expanded', 'true');
  });
  mobileNavClose.addEventListener('click', closeMobileNav);
  mobileNavPanel.addEventListener('click', (e) => {
    if (e.target === mobileNavPanel) closeMobileNav();
  });
  $$('.mobile-nav-links a').forEach((a) => a.addEventListener('click', closeMobileNav));

  // -------------------------------------------------------------------
  // 5. VIDEO PLAYER (WITH EXACT BACKGROUND MUSIC SYNC)
  // -------------------------------------------------------------------
  const videoEl = $('#personal-video');
  const videoFrameShell = $('.video-frame-shell');
  const videoFrame = $('.video-frame');
  const videoPlaceholder = $('#video-placeholder');
  const videoCenterPlay = $('#video-center-play');
  const videoControls = $('#video-controls');
  const videoPlayBtn = $('#video-play-btn');
  const videoMuteBtn = $('#video-mute-btn');
  const videoFsBtn = $('#video-fs-btn');
  const videoProgressWrap = $('#video-progress-wrap');
  const videoProgressFill = $('#video-progress-fill');
  const videoCurrentTime = $('#video-current-time');
  const videoDuration = $('#video-duration');
  const uploadVideoInput = $('#upload-video-input');
  const drawerVideoStatus = $('#drawer-video-status');

  let videoReady = false;
  let videoEndedFlag = false;
  let videoNeedsResetFromPreview = true;

  function applyVideoAspect() {
    if (!videoEl.videoWidth || !videoEl.videoHeight) return;
    const isPortrait = videoEl.videoHeight > videoEl.videoWidth;
    videoFrameShell.classList.toggle('is-portrait', isPortrait);
    videoFrame.style.aspectRatio = `${videoEl.videoWidth} / ${videoEl.videoHeight}`;
  }

  function markVideoReady(label) {
    videoReady = true;
    applyVideoAspect();
    videoPlaceholder.hidden = true;
    videoControls.hidden = false;
    videoCenterPlay.hidden = !videoEl.paused;
    if (drawerVideoStatus) drawerVideoStatus.textContent = `Loaded: ${label}`;
  }

  function loadVideoFile(file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    videoReady = false;
    videoEl.src = url;
    videoEl.load();
    markVideoReady(file.name);
    showToast(`Video ready: ${file.name} 🎬`);
  }

  // Probe permanent assets/our-video.mp4 cleanly
  videoEl.addEventListener('loadedmetadata', () => {
    videoDuration.textContent = formatTime(videoEl.duration);
    applyVideoAspect();
    if (!videoReady) markVideoReady('assets/our-video.mp4 (Forever Us 2027)');
  });
  videoEl.addEventListener('error', () => {
    // Keep placeholder quietly if default file isn't found
    if (!videoReady) {
      videoPlaceholder.hidden = false;
      videoControls.hidden = true;
      videoCenterPlay.hidden = true;
    }
  });
  if (videoEl.readyState >= 1) {
    videoDuration.textContent = formatTime(videoEl.duration);
    markVideoReady('assets/our-video.mp4 (Forever Us 2027)');
  } else if (!videoEl.getAttribute('src')) {
    videoEl.src = MEDIA_CONFIG.videoSrc;
  }

  // Register with audio controller for clean video ↔ voice switching
  audioCtrl.registerForeground('video', () => {
    if (!videoEl.paused) videoEl.pause();
  });

  function toggleVideoPlayback() {
    if (!videoReady) return;
    if (videoEl.paused || videoEl.ended) {
      videoEndedFlag = false;
      if (videoNeedsResetFromPreview) {
        videoNeedsResetFromPreview = false;
        videoEl.currentTime = 0;
      }
      videoEl.play().catch(() => {});
    } else {
      videoEl.pause();
    }
  }

  videoEl.addEventListener('play', () => {
    videoEndedFlag = false;
    videoFrame.classList.add('is-playing');
    videoCenterPlay.hidden = true;
    audioCtrl.onForegroundPlay('video');
  });

  videoEl.addEventListener('pause', () => {
    videoFrame.classList.remove('is-playing');
    if (videoReady) videoCenterPlay.hidden = false;
    if (!videoEndedFlag && !videoEl.ended) {
      audioCtrl.onForegroundPause('video');
    }
  });

  videoEl.addEventListener('ended', () => {
    videoEndedFlag = true;
    videoFrame.classList.remove('is-playing');
    if (videoReady) videoCenterPlay.hidden = false;
    audioCtrl.onForegroundEnded('video');
  });

  videoEl.addEventListener('timeupdate', () => {
    if (!videoEl.duration) return;
    const pct = (videoEl.currentTime / videoEl.duration) * 100;
    videoProgressFill.style.width = `${pct}%`;
    videoProgressWrap.setAttribute('aria-valuenow', String(Math.round(pct)));
    videoCurrentTime.textContent = formatTime(videoEl.currentTime);
  });

  videoEl.addEventListener('click', toggleVideoPlayback);
  videoCenterPlay.addEventListener('click', toggleVideoPlayback);
  videoPlayBtn.addEventListener('click', toggleVideoPlayback);

  videoMuteBtn.addEventListener('click', () => {
    videoEl.muted = !videoEl.muted;
    videoMuteBtn.classList.toggle('is-muted', videoEl.muted);
  });

  videoFsBtn.addEventListener('click', () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else if (videoFrame.requestFullscreen) {
      videoFrame.requestFullscreen();
    } else if (videoEl.webkitEnterFullscreen) {
      videoEl.webkitEnterFullscreen();
    }
  });

  videoProgressWrap.addEventListener('click', (e) => {
    if (!videoEl.duration) return;
    videoNeedsResetFromPreview = false;
    const rect = videoProgressWrap.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    videoEl.currentTime = ratio * videoEl.duration;
  });

  $('#video-upload-btn').addEventListener('click', () => uploadVideoInput.click());
  $('#video-replace-btn').addEventListener('click', () => uploadVideoInput.click());
  uploadVideoInput.addEventListener('change', (e) => loadVideoFile(e.target.files[0]));

  // -------------------------------------------------------------------
  // 6. VOICE RECORDING PLAYER + WAVE VISUALIZER
  // -------------------------------------------------------------------
  const voiceAudio = $('#voice-audio');
  const voiceSanctuary = $('.voice-sanctuary');
  const voicePlayBtn = $('#voice-play-btn');
  const voiceWaveBars = $$('#voice-wave span');
  const voiceStatusText = $('#voice-status-text');
  const voiceCurrentTime = $('#voice-current-time');
  const voiceDuration = $('#voice-duration');
  const voiceProgressWrap = $('#voice-progress-wrap');
  const voiceProgressFill = $('#voice-progress-fill');
  const voiceProgressThumb = $('#voice-progress-thumb');
  const voicePlaceholderHint = $('#voice-placeholder-hint');
  const uploadVoiceInput = $('#upload-voice-input');
  const drawerVoiceStatus = $('#drawer-voice-status');

  let voiceReady = true;
  let voiceEndedFlag = false;
  let waveRafId = null;

  function animateWave(active, seed = 0) {
    voiceWaveBars.forEach((bar, i) => {
      if (!active) {
        const rest = 14 + Math.sin(i * 0.65) * 6;
        bar.style.height = `${rest}%`;
        return;
      }
      const wave1 = Math.sin(seed * 0.008 + i * 0.42);
      const wave2 = Math.cos(seed * 0.013 - i * 0.28);
      const centerBias = 1 - Math.abs(i - voiceWaveBars.length / 2) / (voiceWaveBars.length / 2);
      const h = 18 + (wave1 * 0.5 + wave2 * 0.5 + 1) * 32 * (0.45 + centerBias * 0.55);
      bar.style.height = `${Math.min(96, Math.max(12, h))}%`;
    });
  }

  function startWaveLoop() {
    cancelAnimationFrame(waveRafId);
    const loop = (t) => {
      if (!voiceAudio.paused) {
        animateWave(true, t);
        waveRafId = requestAnimationFrame(loop);
      } else {
        animateWave(false);
      }
    };
    waveRafId = requestAnimationFrame(loop);
  }

  animateWave(false);

  function updateVoiceUI(curr, total) {
    const pct = total > 0 ? Math.min(100, (curr / total) * 100) : 0;
    voiceProgressFill.style.width = `${pct}%`;
    voiceProgressThumb.style.left = `${pct}%`;
    voiceProgressWrap.setAttribute('aria-valuenow', String(Math.round(pct)));
    voiceCurrentTime.textContent = formatTime(curr);
    voiceDuration.textContent = formatTime(total);
  }

  function loadVoiceFile(file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    voiceAudio.src = url;
    voiceAudio.load();
    voiceReady = true;
    voiceStatusText.textContent = `My Voice — ${file.name}`;
    voicePlaceholderHint.textContent = 'Press play to hear my message — background music will pause automatically.';
    if (drawerVoiceStatus) drawerVoiceStatus.textContent = `Loaded: ${file.name}`;
    showToast(`Voice recording ready: ${file.name} 🎧`);
  }

  voiceAudio.addEventListener('loadedmetadata', () => {
    voiceDuration.textContent = formatTime(voiceAudio.duration);
    voiceReady = true;
  });
  voiceAudio.addEventListener('error', () => {
    voiceReady = false;
    voiceStatusText.textContent = 'Voice recording not found — use Customize Media';
  });
  if (voiceAudio.readyState >= 1) {
    voiceDuration.textContent = formatTime(voiceAudio.duration);
  } else if (!voiceAudio.getAttribute('src')) {
    voiceAudio.src = MEDIA_CONFIG.voiceSrc;
  }

  audioCtrl.registerForeground('voice', () => {
    if (!voiceAudio.paused) voiceAudio.pause();
  });

  voiceAudio.addEventListener('play', () => {
    voiceEndedFlag = false;
    voiceSanctuary.classList.add('is-playing');
    voiceStatusText.textContent = 'Listening to my heart ❤️';
    audioCtrl.onForegroundPlay('voice');
    startWaveLoop();
  });

  voiceAudio.addEventListener('pause', () => {
    voiceSanctuary.classList.remove('is-playing');
    if (!voiceEndedFlag && !voiceAudio.ended) {
      voiceStatusText.textContent = 'Paused';
      audioCtrl.onForegroundPause('voice');
    }
  });

  voiceAudio.addEventListener('ended', () => {
    voiceEndedFlag = true;
    voiceSanctuary.classList.remove('is-playing');
    voiceStatusText.textContent = 'Finished — Replay anytime ❤️';
    audioCtrl.onForegroundEnded('voice');
  });

  voiceAudio.addEventListener('timeupdate', () => {
    updateVoiceUI(voiceAudio.currentTime, voiceAudio.duration || 0);
  });

  voicePlayBtn.addEventListener('click', () => {
    if (!voiceReady) return;
    if (voiceAudio.paused || voiceAudio.ended) {
      voiceEndedFlag = false;
      voiceAudio.play().catch(() => {});
    } else {
      voiceAudio.pause();
    }
  });

  voiceProgressWrap.addEventListener('click', (e) => {
    const rect = voiceProgressWrap.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    if (voiceReady && voiceAudio.duration) {
      voiceAudio.currentTime = ratio * voiceAudio.duration;
    }
  });

  uploadVoiceInput.addEventListener('change', (e) => loadVoiceFile(e.target.files[0]));

  // -------------------------------------------------------------------
  // 7. NEW YEAR 2027 COUNTDOWN & INTERACTIVE FIREWORKS
  // -------------------------------------------------------------------
  const cdDays = $('#cd-days');
  const cdHours = $('#cd-hours');
  const cdMinutes = $('#cd-minutes');
  const cdSeconds = $('#cd-seconds');
  const countdownGrid = $('#countdown-grid');
  const countdownLabel = $('#countdown-label');
  const yearBadge2027 = $('#year-badge-2027');
  const launchFireworksBtn = $('#launch-fireworks-btn');

  const target2027 = new Date(2027, 0, 1, 0, 0, 0).getTime();
  let celebratedMidnight = false;

  function updateCountdown() {
    const diff = target2027 - Date.now();
    if (diff <= 0) {
      countdownGrid.hidden = true;
      yearBadge2027.hidden = false;
      countdownLabel.textContent = 'Welcome to our magical new chapter together ✨';
      if (!celebratedMidnight) {
        celebratedMidnight = true;
        if (fireworks) fireworks.launchSalvo(6);
      }
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    cdDays.textContent = String(d).padStart(2, '0');
    cdHours.textContent = String(h).padStart(2, '0');
    cdMinutes.textContent = String(m).padStart(2, '0');
    cdSeconds.textContent = String(s).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  launchFireworksBtn.addEventListener('click', () => {
    if (fireworks) fireworks.launchSalvo(5);
    const rect = launchFireworksBtn.getBoundingClientRect();
    ambient.burstHearts(rect.left + rect.width / 2, rect.top, 26);
  });

  // -------------------------------------------------------------------
  // 8. THE FINAL SECRET MESSAGE (3D WAX-SEALED ENVELOPE)
  // -------------------------------------------------------------------
  const envelopeStage = $('#envelope-stage');
  const openEnvelopeBtn = $('#open-envelope-btn');
  const envelopeCtaWrap = $('.envelope-cta-wrap');
  const secretLetter = $('#secret-letter');
  const refoldEnvelopeBtn = $('#refold-envelope-btn');
  const heartShowerBtn = $('#heart-shower-btn');

  openEnvelopeBtn.addEventListener('click', () => {
    envelopeStage.classList.add('is-open');
    envelopeCtaWrap.classList.add('is-hidden');

    const rect = envelopeStage.getBoundingClientRect();
    ambient.burstHearts(rect.left + rect.width / 2, rect.top + rect.height / 2, 48);

    setTimeout(() => {
      secretLetter.classList.add('is-revealed');
      secretLetter.setAttribute('aria-hidden', 'false');
      requestAnimationFrame(() => {
        secretLetter.classList.add('is-visible');
        secretLetter.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }, 620);
  });

  refoldEnvelopeBtn.addEventListener('click', () => {
    secretLetter.classList.remove('is-visible');
    setTimeout(() => {
      secretLetter.classList.remove('is-revealed');
      secretLetter.setAttribute('aria-hidden', 'true');
      envelopeStage.classList.remove('is-open');
      envelopeCtaWrap.classList.remove('is-hidden');
      envelopeStage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 450);
  });

  heartShowerBtn.addEventListener('click', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ambient.burstHearts(w * 0.25, h * 0.45, 28);
    ambient.burstHearts(w * 0.5, h * 0.35, 36);
    ambient.burstHearts(w * 0.75, h * 0.45, 28);
    showToast('Sending you a million kisses, Madhu ❤️');
  });

  // -------------------------------------------------------------------
  // 9. DISCREET MEDIA CUSTOMIZATION DRAWER
  // -------------------------------------------------------------------
  const mediaDrawer = $('#media-drawer');
  const uploadBgInput = $('#upload-bg-input');

  function openDrawer() {
    mediaDrawer.hidden = false;
  }
  function closeDrawer() {
    mediaDrawer.hidden = true;
  }

  $('#open-media-drawer-btn').addEventListener('click', openDrawer);
  $('#footer-media-btn').addEventListener('click', openDrawer);
  $('#close-media-drawer-btn').addEventListener('click', closeDrawer);
  $('#media-drawer-backdrop').addEventListener('click', closeDrawer);

  $('#drawer-video-btn').addEventListener('click', () => uploadVideoInput.click());
  $('#drawer-voice-btn').addEventListener('click', () => uploadVoiceInput.click());
  $('#drawer-bg-btn').addEventListener('click', () => uploadBgInput.click());

  uploadBgInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    audioCtrl.setCustomBgSource(url, file.name);
    audioCtrl.userWantsBg = true;
    audioCtrl.playBg(true);
    showToast(`Background song set: ${file.name} ♪`);
  });

  // ESC key closes drawers/menus
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawer();
      closeMobileNav();
    }
  });
})();
