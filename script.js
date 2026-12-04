/**
 * Anaya's Birthday Keepsake
 * Wax-Seal Curtain, Rose Petals & Fireworks Canvas, Music-Box Melody,
 * Interactive Cake Ritual, Flip Promise Cards, and Personalize Studio.
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'anaya_keepsake_v2';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const DEFAULT_CONFIG = {
    signature: 'Always yours',
    eyebrow: 'For the one who holds my heart',
    subtitle:
      'Every year with you feels softer, brighter, and fuller than the last. Here is a quiet little corner of the world made just to celebrate you today.',
    letter: [
      'There are a hundred big moments worth celebrating, yet somehow the ones I treasure most are the quiet, ordinary ones with you—the way your smile softens a whole room, the warmth in your voice, and the effortless grace you bring into my life every single day.',
      'Thank you for being my favorite person to laugh with, dream with, and simply sit beside when the world slows down. Knowing you and loving you is the easiest, sweetest part of my days.',
      'Today is all about you. I hope this new year wraps you in gentle mornings, unforgettable adventures, and all the happiness you so freely give to everyone around you.',
    ].join('\n\n'),
    closingNote:
      'Sorry Anaya, me kuch jada nahi kar paya tumhe khush karne ke liye lekin jitna kar sakta tha mene kiya sorry 😔',
  };

  function cloneDefaults() {
    return { ...DEFAULT_CONFIG };
  }

  function loadInitialConfig() {
    let config = cloneDefaults();

    if (window.__ANAYA_PRELOADED_CONFIG__) {
      config = mergeConfig(config, window.__ANAYA_PRELOADED_CONFIG__);
    } else {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          config = mergeConfig(config, JSON.parse(raw));
        }
      } catch {
        // Ignore storage read errors in restricted contexts
      }
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('from')) config.signature = params.get('from').trim();
    if (params.get('eyebrow')) config.eyebrow = params.get('eyebrow').trim();
    if (params.get('subtitle')) config.subtitle = params.get('subtitle').trim();
    if (params.get('letter')) config.letter = params.get('letter').trim();
    if (params.get('closing')) config.closingNote = params.get('closing').trim();

    return config;
  }

  function mergeConfig(base, patch) {
    if (!patch || typeof patch !== 'object') return base;
    return {
      signature: typeof patch.signature === 'string' && patch.signature.trim() ? patch.signature.trim() : base.signature,
      eyebrow: typeof patch.eyebrow === 'string' && patch.eyebrow.trim() ? patch.eyebrow.trim() : base.eyebrow,
      subtitle: typeof patch.subtitle === 'string' && patch.subtitle.trim() ? patch.subtitle.trim() : base.subtitle,
      letter: typeof patch.letter === 'string' && patch.letter.trim() ? patch.letter.trim() : base.letter,
      closingNote:
        typeof patch.closingNote === 'string' && patch.closingNote.trim()
          ? patch.closingNote.trim()
          : base.closingNote,
    };
  }

  let currentConfig = loadInitialConfig();

  function saveConfig() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentConfig));
      return true;
    } catch {
      return false;
    }
  }

  /* ------------------------------------------------------------------------
     Render Config Safely into Page DOM
     ------------------------------------------------------------------------ */
  const heroEyebrowEl = document.getElementById('hero-eyebrow');
  const heroSubtitleEl = document.getElementById('hero-subtitle');
  const letterBodyEl = document.getElementById('letter-body');
  const signatureEl = document.getElementById('sender-signature');
  const closingNoteTextEl = document.getElementById('closing-note-text');

  function applyConfigToPage() {
    if (heroEyebrowEl) heroEyebrowEl.textContent = currentConfig.eyebrow || DEFAULT_CONFIG.eyebrow;
    if (heroSubtitleEl) heroSubtitleEl.textContent = currentConfig.subtitle || DEFAULT_CONFIG.subtitle;
    if (signatureEl) signatureEl.textContent = currentConfig.signature || DEFAULT_CONFIG.signature;
    if (closingNoteTextEl) closingNoteTextEl.textContent = currentConfig.closingNote || DEFAULT_CONFIG.closingNote;

    if (letterBodyEl) {
      letterBodyEl.textContent = '';
      const paragraphs = (currentConfig.letter || DEFAULT_CONFIG.letter)
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);

      paragraphs.forEach((text) => {
        const p = document.createElement('p');
        p.textContent = text;
        letterBodyEl.appendChild(p);
      });
    }
  }

  applyConfigToPage();

  /* ------------------------------------------------------------------------
     Gentle Web Audio Music-Box Chime & Birthday Melody
     ------------------------------------------------------------------------ */
  const soundToggleBtn = document.getElementById('sound-toggle');
  const soundLabelEl = document.getElementById('sound-label');
  let soundEnabled = true;
  let audioCtx = null;
  let masterGain = null;
  let melodyRunId = 0;

  function ensureAudio() {
    if (!soundEnabled) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!audioCtx) {
      audioCtx = new AudioCtx();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 1;
      masterGain.connect(audioCtx.destination);
    }

    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    if (masterGain) {
      masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
      masterGain.gain.setValueAtTime(1, audioCtx.currentTime);
    }

    return audioCtx;
  }

  function silenceAudio() {
    melodyRunId += 1;
    if (audioCtx && masterGain) {
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(0.0001, now, 0.04);
    }
  }

  function playNote(freq, delaySec = 0, durationSec = 1.0, gainPeak = 0.05) {
    const ctx = ensureAudio();
    if (!ctx || !masterGain) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);
    overtoneGain.gain.setValueAtTime(0.16, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.022);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + durationSec + 0.04);
    overtone.stop(now + durationSec + 0.04);
  }

  function playWelcomeChime() {
    const chord = [523.25, 659.25, 783.99, 987.77, 1318.51];
    chord.forEach((f, idx) => playNote(f, idx * 0.075, 1.35, 0.042));
  }

  function playBirthdayMelody() {
    if (!soundEnabled) return;
    melodyRunId += 1;
    const runId = melodyRunId;

    // Gentle celesta-style "Happy Birthday" melody (C major)
    const sequence = [
      // Happy birthday to you
      [392.0, 0.0, 0.34, 261.63],
      [392.0, 0.28, 0.28, null],
      [440.0, 0.56, 0.52, null],
      [392.0, 1.08, 0.52, null],
      [523.25, 1.60, 0.52, 261.63],
      [493.88, 2.12, 0.92, 196.0],
      // Happy birthday to you
      [392.0, 3.12, 0.34, null],
      [392.0, 3.40, 0.28, null],
      [440.0, 3.68, 0.52, null],
      [392.0, 4.20, 0.52, null],
      [587.33, 4.72, 0.52, 196.0],
      [523.25, 5.24, 0.92, 261.63],
      // Happy birthday dear Anaya
      [392.0, 6.24, 0.34, null],
      [392.0, 6.52, 0.28, null],
      [783.99, 6.80, 0.54, 261.63],
      [659.25, 7.34, 0.52, null],
      [523.25, 7.86, 0.52, 174.61],
      [493.88, 8.38, 0.52, null],
      [440.0, 8.90, 0.92, null],
      // Happy birthday to you
      [698.46, 9.90, 0.34, 174.61],
      [698.46, 10.18, 0.28, null],
      [659.25, 10.46, 0.52, 261.63],
      [523.25, 10.98, 0.52, null],
      [587.33, 11.50, 0.54, 196.0],
      [523.25, 12.06, 1.45, 261.63],
    ];

    sequence.forEach(([freq, delay, dur, bass]) => {
      window.setTimeout(() => {
        if (!soundEnabled || melodyRunId !== runId) return;
        playNote(freq, 0, dur, 0.045);
        if (bass) {
          playNote(bass, 0, dur + 0.35, 0.022);
        }
      }, delay * 1000);
    });
  }

  if (soundToggleBtn && soundLabelEl) {
    soundToggleBtn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      soundToggleBtn.setAttribute('aria-pressed', String(soundEnabled));
      soundLabelEl.textContent = soundEnabled ? 'Chime On' : 'Chime Off';
      if (soundEnabled) {
        playNote(783.99, 0, 0.45, 0.036);
      } else {
        silenceAudio();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Canvas Engine: Stardust, Drifting Rose Petals, Fireworks & Confetti
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('celebration-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;

  const CONFETTI_COLORS = [
    '#d6a866',
    '#ebd2a4',
    '#d88e8d',
    '#f0c7c3',
    '#fffaf2',
    '#b8807c',
  ];

  const sparkles = [];
  const petals = [];
  const confetti = [];
  const fireworks = [];
  let viewportW = 0;
  let viewportH = 0;
  let rafId = null;

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewportW = window.innerWidth;
    viewportH = window.innerHeight;
    canvas.width = Math.floor(viewportW * dpr);
    canvas.height = Math.floor(viewportH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createSparkle(randomY = true) {
    return {
      x: Math.random() * viewportW,
      y: randomY ? Math.random() * viewportH : viewportH + 12,
      radius: 0.9 + Math.random() * 1.9,
      vy: -(0.12 + Math.random() * 0.26),
      vx: (Math.random() - 0.5) * 0.16,
      alphaPhase: Math.random() * Math.PI * 2,
      alphaSpeed: 0.012 + Math.random() * 0.02,
      warm: Math.random() > 0.35,
    };
  }

  function createPetal(randomY = true) {
    return {
      x: Math.random() * viewportW,
      y: randomY ? Math.random() * viewportH : -24,
      size: 6 + Math.random() * 6,
      vy: 0.42 + Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.35,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.014 + Math.random() * 0.015,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.022,
      tint: Math.random() > 0.4 ? 'rgba(226, 168, 165, 0.42)' : 'rgba(241, 206, 198, 0.48)',
    };
  }

  function initAmbientParticles() {
    if (prefersReducedMotion || !viewportW) return;
    sparkles.length = 0;
    petals.length = 0;
    const sparkleCount = Math.min(34, Math.max(16, Math.floor(viewportW / 36)));
    const petalCount = Math.min(14, Math.max(7, Math.floor(viewportW / 95)));
    for (let i = 0; i < sparkleCount; i += 1) sparkles.push(createSparkle(true));
    for (let i = 0; i < petalCount; i += 1) petals.push(createPetal(true));
  }

  function launchConfetti({ count = 95, originX = 0.5, originY = 0.42 } = {}) {
    if (!ctx || prefersReducedMotion) return;
    const cx = viewportW * originX;
    const cy = viewportH * originY;

    for (let i = 0; i < count; i += 1) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.4;
      const speed = 4 + Math.random() * 9.5;
      const isRibbon = Math.random() > 0.28;

      confetti.push({
        x: cx + (Math.random() - 0.5) * 90,
        y: cy + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 2.5,
        gravity: 0.16 + Math.random() * 0.08,
        drag: 0.985,
        w: isRibbon ? 5 + Math.random() * 5 : 3 + Math.random() * 2.5,
        h: isRibbon ? 9 + Math.random() * 8 : 3 + Math.random() * 2.5,
        isRibbon,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.16,
        tiltPhase: Math.random() * Math.PI * 2,
        tiltSpeed: 0.08 + Math.random() * 0.12,
        alpha: 1,
      });
    }
  }

  function launchFirework({ xRatio = 0.5, yRatio = 0.3 } = {}) {
    if (!ctx || prefersReducedMotion) return;
    const cx = viewportW * xRatio;
    const cy = viewportH * yRatio;
    const sparks = 28;
    for (let i = 0; i < sparks; i += 1) {
      const angle = (Math.PI * 2 * i) / sparks + (Math.random() - 0.5) * 0.15;
      const speed = 2.2 + Math.random() * 4.4;
      fireworks.push({
        x: cx,
        y: cy,
        prevX: cx,
        prevY: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.045,
        drag: 0.97,
        alpha: 1,
        decay: 0.016 + Math.random() * 0.01,
        color: i % 2 === 0 ? '#d8a85c' : '#df9896',
      });
    }
  }

  function renderFrame() {
    if (!ctx) return;
    ctx.clearRect(0, 0, viewportW, viewportH);

    // 1. Ambient gold stardust
    for (let i = 0; i < sparkles.length; i += 1) {
      const s = sparkles[i];
      s.x += s.vx;
      s.y += s.vy;
      s.alphaPhase += s.alphaSpeed;

      if (s.y < -16 || s.x < -16 || s.x > viewportW + 16) {
        sparkles[i] = createSparkle(false);
        continue;
      }

      const alpha = 0.16 + ((Math.sin(s.alphaPhase) + 1) * 0.5) * 0.45;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fillStyle = s.warm
        ? `rgba(206, 159, 94, ${alpha.toFixed(3)})`
        : `rgba(218, 152, 148, ${alpha.toFixed(3)})`;
      ctx.fill();
    }

    // 2. Drifting blush rose petals
    for (let i = 0; i < petals.length; i += 1) {
      const p = petals[i];
      p.swayPhase += p.swaySpeed;
      p.x += p.vx + Math.sin(p.swayPhase) * 0.45;
      p.y += p.vy;
      p.rot += p.rotSpeed;

      if (p.y > viewportH + 24 || p.x < -30 || p.x > viewportW + 30) {
        petals[i] = createPetal(false);
        continue;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, 0.65 + 0.35 * Math.abs(Math.sin(p.swayPhase)));
      ctx.fillStyle = p.tint;
      ctx.beginPath();
      ctx.moveTo(0, -p.size * 0.6);
      ctx.quadraticCurveTo(p.size * 0.8, -p.size * 0.2, 0, p.size * 0.7);
      ctx.quadraticCurveTo(-p.size * 0.8, -p.size * 0.2, 0, -p.size * 0.6);
      ctx.fill();
      ctx.restore();
    }

    // 3. Golden & rose firework trails
    for (let i = fireworks.length - 1; i >= 0; i -= 1) {
      const f = fireworks[i];
      f.prevX = f.x;
      f.prevY = f.y;
      f.vx *= f.drag;
      f.vy = f.vy * f.drag + f.gravity;
      f.x += f.vx;
      f.y += f.vy;
      f.alpha -= f.decay;

      if (f.alpha <= 0) {
        fireworks.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, f.alpha);
      ctx.strokeStyle = f.color;
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(f.prevX, f.prevY);
      ctx.lineTo(f.x, f.y);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Celebratory confetti
    for (let i = confetti.length - 1; i >= 0; i -= 1) {
      const p = confetti[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx + Math.sin(p.tiltPhase) * 0.45;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.tiltPhase += p.tiltSpeed;

      if (p.y > viewportH * 0.82) p.alpha -= 0.022;
      if (p.alpha <= 0 || p.y > viewportH + 40) {
        confetti.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.isRibbon) {
        ctx.scale(1, Math.max(0.25, Math.abs(Math.cos(p.tiltPhase))));
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    rafId = window.requestAnimationFrame(renderFrame);
  }

  if (canvas && ctx) {
    resizeCanvas();
    initAmbientParticles();
    if (!prefersReducedMotion) {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    window.addEventListener('resize', () => {
      resizeCanvas();
      initAmbientParticles();
    });

    document.addEventListener('visibilitychange', () => {
      if (prefersReducedMotion) return;
      if (document.hidden && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && rafId === null) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Wax-Sealed Invitation Opening Curtain
     ------------------------------------------------------------------------ */
  const curtainEl = document.getElementById('invitation-curtain');
  const openInvitationBtn = document.getElementById('open-invitation-btn');
  const replayIntroBtn = document.getElementById('replay-intro-btn');

  function openCurtain(withEffects = true) {
    if (!curtainEl || curtainEl.hidden) {
      document.body.classList.remove('intro-locked');
      return;
    }

    curtainEl.classList.add('is-opening');
    document.body.classList.remove('intro-locked');

    if (withEffects) {
      playWelcomeChime();
      launchConfetti({ count: 55, originX: 0.5, originY: 0.45 });
    }

    const delay = prefersReducedMotion ? 50 : 920;
    window.setTimeout(() => {
      curtainEl.hidden = true;
      curtainEl.classList.remove('is-opening');
    }, delay);
  }

  function replayCurtain() {
    if (!curtainEl) return;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    curtainEl.classList.remove('is-opening');
    curtainEl.hidden = false;
    document.body.classList.add('intro-locked');
    if (openInvitationBtn) {
      window.setTimeout(() => openInvitationBtn.focus(), 120);
    }
  }

  if (openInvitationBtn) {
    openInvitationBtn.addEventListener('click', () => openCurtain(true));
  }
  if (replayIntroBtn) {
    replayIntroBtn.addEventListener('click', replayCurtain);
  }

  if (new URLSearchParams(window.location.search).get('skipIntro') === '1') {
    openCurtain(false);
  }

  /* ------------------------------------------------------------------------
     Interactive Birthday Cake & Candles
     ------------------------------------------------------------------------ */
  const cakeCard = document.querySelector('.cake-card');
  const candleBtns = Array.from(document.querySelectorAll('.candle-btn'));
  const candleStatusEl = document.getElementById('candle-status');
  const instructionEl = document.getElementById('cake-instruction');
  const blowBtn = document.getElementById('blow-btn');
  const relightBtn = document.getElementById('relight-btn');
  const wishRevealEl = document.getElementById('wish-reveal');
  const sparkleAgainBtn = document.getElementById('sparkle-again-btn');

  let isBlowingSequence = false;
  let celebrationTriggered = false;
  const CANDLE_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0];

  function getLitCount() {
    return candleBtns.filter((btn) => btn.classList.contains('is-lit')).length;
  }

  function triggerSmoke(btn) {
    btn.classList.remove('is-smoking');
    void btn.offsetWidth;
    btn.classList.add('is-smoking');
    window.setTimeout(() => btn.classList.remove('is-smoking'), 1500);
  }

  function extinguishCandle(btn, idx, withSound = true) {
    if (!btn.classList.contains('is-lit')) return;
    btn.classList.remove('is-lit');
    btn.setAttribute('aria-pressed', 'false');
    const wishWord = btn.dataset.wish || 'Wish';
    btn.setAttribute('aria-label', `Candle ${idx + 1} for ${wishWord}, blown out. Tap to relight.`);
    triggerSmoke(btn);
    if (withSound) {
      playNote(CANDLE_NOTES[idx % CANDLE_NOTES.length], 0, 0.55, 0.032);
    }
  }

  function lightCandle(btn, idx) {
    btn.classList.add('is-lit');
    btn.classList.remove('is-smoking');
    btn.setAttribute('aria-pressed', 'true');
    const wishWord = btn.dataset.wish || 'Wish';
    btn.setAttribute('aria-label', `Candle ${idx + 1} for ${wishWord}, currently lit. Tap to blow out.`);
  }

  function getCakeOriginYRatio() {
    if (!cakeCard) return 0.42;
    const rect = cakeCard.getBoundingClientRect();
    const y = (rect.top + rect.height * 0.36) / Math.max(window.innerHeight, 1);
    return Math.min(0.8, Math.max(0.2, y));
  }

  function syncCakeState() {
    const litCount = getLitCount();
    const total = candleBtns.length;

    if (candleStatusEl) {
      if (litCount === 0) candleStatusEl.textContent = 'All wishes sent skyward';
      else if (litCount === 1) candleStatusEl.textContent = '1 candle still glowing';
      else candleStatusEl.textContent = `${litCount} of ${total} candles glowing`;
    }

    if (litCount === 0) {
      if (cakeCard) cakeCard.dataset.state = 'blown';
      if (blowBtn) blowBtn.hidden = true;
      if (relightBtn) relightBtn.hidden = false;
      if (instructionEl) {
        instructionEl.textContent = 'Every flame is out—may this year hold everything you wished for.';
      }
      if (wishRevealEl) wishRevealEl.hidden = false;

      if (!celebrationTriggered) {
        celebrationTriggered = true;
        playBirthdayMelody();
        const originY = getCakeOriginYRatio();
        launchConfetti({ count: 95, originX: 0.5, originY });
        launchFirework({ xRatio: 0.28, yRatio: 0.28 });
        window.setTimeout(() => {
          launchFirework({ xRatio: 0.72, yRatio: 0.25 });
          launchConfetti({ count: 55, originX: 0.35, originY: originY - 0.04 });
          launchConfetti({ count: 55, originX: 0.65, originY: originY - 0.04 });
        }, 300);
      }
    } else {
      celebrationTriggered = false;
      if (cakeCard) cakeCard.dataset.state = 'lit';
      if (blowBtn) blowBtn.hidden = false;
      if (relightBtn) relightBtn.hidden = true;
      if (wishRevealEl) wishRevealEl.hidden = true;
      if (instructionEl) {
        instructionEl.textContent = 'Tap each glowing candle flame, or blow them all out together for a surprise.';
      }
    }
  }

  candleBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      if (isBlowingSequence) return;
      if (btn.classList.contains('is-lit')) {
        extinguishCandle(btn, idx, true);
      } else {
        lightCandle(btn, idx);
        playNote(CANDLE_NOTES[idx % CANDLE_NOTES.length] * 0.75, 0, 0.35, 0.025);
      }
      syncCakeState();
    });
  });

  if (blowBtn) {
    blowBtn.addEventListener('click', () => {
      if (isBlowingSequence) return;
      const litCandles = candleBtns
        .map((btn, idx) => ({ btn, idx }))
        .filter(({ btn }) => btn.classList.contains('is-lit'));

      if (litCandles.length === 0) {
        syncCakeState();
        return;
      }

      isBlowingSequence = true;
      blowBtn.disabled = true;

      litCandles.forEach(({ btn, idx }, order) => {
        window.setTimeout(() => {
          extinguishCandle(btn, idx, false);
          if (order === litCandles.length - 1) {
            isBlowingSequence = false;
            blowBtn.disabled = false;
            syncCakeState();
          } else if (candleStatusEl) {
            const remaining = getLitCount();
            candleStatusEl.textContent =
              remaining === 1 ? '1 candle still glowing' : `${remaining} of ${candleBtns.length} candles glowing`;
          }
        }, order * 120);
      });
    });
  }

  if (relightBtn) {
    relightBtn.addEventListener('click', () => {
      if (isBlowingSequence) return;
      silenceAudio();
      candleBtns.forEach((btn, idx) => lightCandle(btn, idx));
      if (soundEnabled) {
        playNote(659.25, 0.05, 0.45, 0.03);
        playNote(783.99, 0.14, 0.55, 0.03);
      }
      syncCakeState();
    });
  }

  if (sparkleAgainBtn) {
    sparkleAgainBtn.addEventListener('click', () => {
      playWelcomeChime();
      launchConfetti({ count: 80, originX: 0.5, originY: 0.72 });
      launchFirework({ xRatio: 0.32, yRatio: 0.35 });
      launchFirework({ xRatio: 0.68, yRatio: 0.32 });
    });
  }

  syncCakeState();

  /* ------------------------------------------------------------------------
     Interactive Flip Promise Cards
     ------------------------------------------------------------------------ */
  const flipCards = Array.from(document.querySelectorAll('.flip-card'));
  flipCards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      const next = !card.classList.contains('is-flipped');
      card.classList.toggle('is-flipped', next);
      card.setAttribute('aria-pressed', String(next));
      playNote(next ? CANDLE_NOTES[(idx + 1) % CANDLE_NOTES.length] : 440, 0, 0.45, 0.025);
    });
  });

  /* ------------------------------------------------------------------------
     Personalize Studio Drawer & Standalone HTML Export
     ------------------------------------------------------------------------ */
  const drawerEl = document.getElementById('personalize-drawer');
  const backdropEl = document.getElementById('drawer-backdrop');
  const openDrawerBtns = [
    document.getElementById('open-personalize-btn'),
    document.getElementById('footer-personalize-btn'),
  ].filter(Boolean);
  const closeDrawerBtn = document.getElementById('close-drawer-btn');

  const inputSignature = document.getElementById('input-signature');
  const inputEyebrow = document.getElementById('input-eyebrow');
  const inputSubtitle = document.getElementById('input-subtitle');
  const inputLetter = document.getElementById('input-letter');
  const inputClosingNote = document.getElementById('input-closing-note');
  const drawerFeedbackEl = document.getElementById('drawer-feedback');

  const downloadKeepsakeBtn = document.getElementById('download-keepsake-btn');
  const copyLinkBtn = document.getElementById('copy-link-btn');
  const resetDefaultsBtn = document.getElementById('reset-defaults-btn');

  let feedbackTimer = null;

  function showDrawerFeedback(msg) {
    if (!drawerFeedbackEl) return;
    drawerFeedbackEl.textContent = msg;
    window.clearTimeout(feedbackTimer);
    feedbackTimer = window.setTimeout(() => {
      drawerFeedbackEl.textContent = '';
    }, 3600);
  }

  function syncDrawerFields() {
    if (inputSignature) inputSignature.value = currentConfig.signature;
    if (inputEyebrow) inputEyebrow.value = currentConfig.eyebrow;
    if (inputSubtitle) inputSubtitle.value = currentConfig.subtitle;
    if (inputLetter) inputLetter.value = currentConfig.letter;
    if (inputClosingNote) inputClosingNote.value = currentConfig.closingNote;
  }

  function openDrawer() {
    if (!drawerEl || !backdropEl) return;
    syncDrawerFields();
    backdropEl.hidden = false;
    drawerEl.hidden = false;
    document.body.classList.add('drawer-open');
    if (inputSignature) inputSignature.focus();
  }

  function closeDrawer() {
    if (!drawerEl || !backdropEl) return;
    drawerEl.hidden = true;
    backdropEl.hidden = true;
    document.body.classList.remove('drawer-open');
  }

  openDrawerBtns.forEach((btn) => btn.addEventListener('click', openDrawer));
  if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeDrawer);
  if (backdropEl) backdropEl.addEventListener('click', closeDrawer);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawerEl && !drawerEl.hidden) {
      closeDrawer();
    }
  });

  function bindTextField(el, key) {
    if (!el) return;
    el.addEventListener('input', () => {
      currentConfig[key] = el.value;
      applyConfigToPage();
      saveConfig();
    });
  }

  bindTextField(inputSignature, 'signature');
  bindTextField(inputEyebrow, 'eyebrow');
  bindTextField(inputSubtitle, 'subtitle');
  bindTextField(inputLetter, 'letter');
  bindTextField(inputClosingNote, 'closingNote');

  if (resetDefaultsBtn) {
    resetDefaultsBtn.addEventListener('click', () => {
      currentConfig = cloneDefaults();
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
      applyConfigToPage();
      syncDrawerFields();
      showDrawerFeedback('Restored original keepsake wording.');
    });
  }

  if (copyLinkBtn) {
    copyLinkBtn.addEventListener('click', async () => {
      const url = new URL(window.location.href);
      url.searchParams.set('from', currentConfig.signature || DEFAULT_CONFIG.signature);
      if (currentConfig.eyebrow !== DEFAULT_CONFIG.eyebrow) {
        url.searchParams.set('eyebrow', currentConfig.eyebrow);
      } else {
        url.searchParams.delete('eyebrow');
      }
      if (currentConfig.subtitle !== DEFAULT_CONFIG.subtitle) {
        url.searchParams.set('subtitle', currentConfig.subtitle);
      } else {
        url.searchParams.delete('subtitle');
      }
      if (currentConfig.letter !== DEFAULT_CONFIG.letter) {
        url.searchParams.set('letter', currentConfig.letter);
      } else {
        url.searchParams.delete('letter');
      }
      if (currentConfig.closingNote !== DEFAULT_CONFIG.closingNote) {
        url.searchParams.set('closing', currentConfig.closingNote);
      } else {
        url.searchParams.delete('closing');
      }

      const shareUrl = url.toString();
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(shareUrl);
          showDrawerFeedback('Shareable link copied to clipboard!');
          return;
        }
      } catch {
        // Fallback below
      }
      showDrawerFeedback('Share URL ready in your browser address bar.');
      try {
        window.history.replaceState(null, '', shareUrl);
      } catch {
        // ignore in sandboxed frames
      }
    });
  }

  async function collectInlineStyles() {
    try {
      const res = await fetch('styles.css');
      if (res.ok) return await res.text();
    } catch {
      // Fallback to CSSOM
    }
    const rules = [];
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        if (sheet.href && !sheet.href.endsWith('styles.css')) continue;
        for (const rule of Array.from(sheet.cssRules || [])) {
          rules.push(rule.cssText);
        }
      } catch {
        // Ignore cross-origin sheets
      }
    }
    return rules.join('\n');
  }

  async function collectInlineScript() {
    const res = await fetch('script.js');
    if (!res.ok) throw new Error('Unable to bundle script');
    return await res.text();
  }

  if (downloadKeepsakeBtn) {
    downloadKeepsakeBtn.addEventListener('click', async () => {
      downloadKeepsakeBtn.disabled = true;
      showDrawerFeedback('Preparing standalone card...');

      try {
        const [cssText, jsText] = await Promise.all([collectInlineStyles(), collectInlineScript()]);
        const docClone = document.documentElement.cloneNode(true);

        // Reset runtime state inside exported clone so Anaya sees the full opening seal
        const clonedBody = docClone.querySelector('body');
        if (clonedBody) {
          clonedBody.className = 'intro-locked';
        }
        const clonedCurtain = docClone.querySelector('#invitation-curtain');
        if (clonedCurtain) {
          clonedCurtain.hidden = false;
          clonedCurtain.classList.remove('is-opening');
        }
        const clonedDrawer = docClone.querySelector('#personalize-drawer');
        const clonedBackdrop = docClone.querySelector('#drawer-backdrop');
        if (clonedDrawer) clonedDrawer.hidden = true;
        if (clonedBackdrop) clonedBackdrop.hidden = true;

        // Reset flip cards and cake state in export
        docClone.querySelectorAll('.flip-card').forEach((c) => {
          c.classList.remove('is-flipped');
          c.setAttribute('aria-pressed', 'false');
        });
        docClone.querySelectorAll('.candle-btn').forEach((c) => {
          c.classList.add('is-lit');
          c.classList.remove('is-smoking');
          c.setAttribute('aria-pressed', 'true');
        });
        const clonedCakeCard = docClone.querySelector('.cake-card');
        if (clonedCakeCard) clonedCakeCard.dataset.state = 'lit';
        const clonedBlowBtn = docClone.querySelector('#blow-btn');
        const clonedRelightBtn = docClone.querySelector('#relight-btn');
        const clonedWishReveal = docClone.querySelector('#wish-reveal');
        if (clonedBlowBtn) clonedBlowBtn.hidden = false;
        if (clonedRelightBtn) clonedRelightBtn.hidden = true;
        if (clonedWishReveal) clonedWishReveal.hidden = true;
        const clonedFeedback = docClone.querySelector('#drawer-feedback');
        if (clonedFeedback) clonedFeedback.textContent = '';

        // Swap external stylesheet/script for inlined equivalents
        docClone.querySelectorAll('link[rel="stylesheet"][href="styles.css"]').forEach((el) => el.remove());
        docClone.querySelectorAll('script[src="script.js"]').forEach((el) => el.remove());

        const head = docClone.querySelector('head');
        if (head && cssText) {
          const styleTag = document.createElement('style');
          styleTag.textContent = cssText.replace(/<\/style/gi, '<\\/style');
          head.appendChild(styleTag);
        }

        if (clonedBody) {
          const configScript = document.createElement('script');
          const safeJson = JSON.stringify(currentConfig).replace(/</g, '\\u003c');
          configScript.textContent = `window.__ANAYA_PRELOADED_CONFIG__ = ${safeJson};`;
          clonedBody.appendChild(configScript);

          const mainScript = document.createElement('script');
          mainScript.textContent = jsText.replace(/<\/script/gi, '<\\/script');
          clonedBody.appendChild(mainScript);
        }

        const htmlOutput = `<!DOCTYPE html>\n${docClone.outerHTML}`;
        const blob = new Blob([htmlOutput], { type: 'text/html;charset=utf-8' });
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = 'happy-birthday-anaya.html';
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
        showDrawerFeedback('Downloaded happy-birthday-anaya.html!');
      } catch {
        showDrawerFeedback('Export works when served over HTTP/preview. Your edits are saved locally.');
      } finally {
        downloadKeepsakeBtn.disabled = false;
      }
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
})();
