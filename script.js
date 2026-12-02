(() => {
  const slides = Array.from(document.querySelectorAll('.p-slide'));
  const navBtns = Array.from(document.querySelectorAll('.nav-btn'));
  const wipeCurtain = document.getElementById('wipeCurtain');
  const prevBtn = document.getElementById('prevSlideBtn');
  const nextBtn = document.getElementById('nextSlideBtn');
  const autoPlayToggle = document.getElementById('autoPlayToggle');
  const slideIndicator = document.getElementById('slideIndicator');
  const dotsContainer = document.getElementById('dotsContainer');
  const phoneHang = document.getElementById('phoneHang');

  let currentIndex = 0;
  let isAutoPlaying = true;
  let autoTimer = null;
  let isTransitioning = false;
  const SLIDE_INTERVAL = 7000;

  // 1. Background Music Switcher (5 Hook Tracks) - On-demand streaming
  const MUSIC_TRACKS = {
    rasputin: { label: '🎵 Rasputin', src: 'rasputin-hook.opus' },
    dilruba: { label: '🎶 Dilruba', src: 'dilrubadilnaseen.mp3' },
    billiejean: { label: '🕺 Billie Jean', src: 'billiejean.mp3' },
    avenger: { label: '🛡️ Avengers', src: 'avenger.mp3' },
    bellaciao: { label: '🎭 Bella Ciao', src: 'bellaciao.mp3' }
  };

  const trackKeys = Object.keys(MUSIC_TRACKS);
  let currentTrackKey = trackKeys[Math.floor(Math.random() * trackKeys.length)];
  let bgMusic = null;
  let isSwitchingTrack = false;

  function playNextTrack() {
    if (isSwitchingTrack) return;
    isSwitchingTrack = true;
    const keys = Object.keys(MUSIC_TRACKS);
    const nextIdx = (keys.indexOf(currentTrackKey) + 1) % keys.length;
    selectTrack(keys[nextIdx]);
    setTimeout(() => { isSwitchingTrack = false; }, 400);
  }

  function getBgMusic() {
    if (!bgMusic) {
      bgMusic = new Audio();
      bgMusic.preload = 'none';
      bgMusic.src = MUSIC_TRACKS[currentTrackKey].src;
      bgMusic.loop = false;
      bgMusic.volume = 0.55;

      // Auto-advance to next track when hook ends (e.g., Rasputin)
      bgMusic.addEventListener('timeupdate', () => {
        if (isSwitchingTrack) return;
        const track = MUSIC_TRACKS[currentTrackKey];
        if (track && typeof track.hookStart === 'number' && typeof track.hookEnd === 'number') {
          if (bgMusic.currentTime >= track.hookEnd) {
            playNextTrack();
          } else if (bgMusic.currentTime < track.hookStart - 0.5) {
            bgMusic.currentTime = track.hookStart;
          }
        }
      });

      // Auto-advance when any hook clip finishes playing
      bgMusic.addEventListener('ended', () => {
        playNextTrack();
      });

      bgMusic.addEventListener('play', () => {
        if (musicMuteBtn) musicMuteBtn.classList.add('is-playing');
      });

      bgMusic.addEventListener('pause', () => {
        if (musicMuteBtn) musicMuteBtn.classList.remove('is-playing');
      });

      bgMusic.addEventListener('loadedmetadata', () => {
        const track = MUSIC_TRACKS[currentTrackKey];
        if (track && typeof track.hookStart === 'number' && bgMusic.currentTime < track.hookStart) {
          bgMusic.currentTime = track.hookStart;
        }
      });
    }
    return bgMusic;
  }

  let hasStartedMusic = false;
  let isMuted = true;

  const musicMuteBtn = document.getElementById('musicMuteBtn');
  const audioStateIcon = document.getElementById('audioStateIcon');
  const musicTrackName = document.getElementById('musicTrackName');
  const musicNextBtn = document.getElementById('musicNextBtn');
  const musicMenuBtn = document.getElementById('musicMenuBtn');
  const musicDropdown = document.getElementById('musicDropdown');
  const musicOptions = Array.from(document.querySelectorAll('.music-option'));

  // Sync UI badge & dropdown active state with the randomly chosen initial track
  if (musicTrackName) musicTrackName.textContent = MUSIC_TRACKS[currentTrackKey].label;
  if (musicMuteBtn && audioStateIcon) {
    musicMuteBtn.classList.toggle('is-muted', isMuted);
    audioStateIcon.textContent = isMuted ? '🔇' : '🔊';
  }
  musicOptions.forEach(opt => opt.classList.toggle('active', opt.dataset.track === currentTrackKey));

  function startMusic() {
    // Muted by default with no autoplay; music starts only on explicit player tap.
    return;
  }

  function toggleMute() {
    isMuted = !isMuted;
    if (musicMuteBtn && audioStateIcon) {
      musicMuteBtn.classList.toggle('is-muted', isMuted);
      audioStateIcon.textContent = isMuted ? '🔇' : '🔊';
    }

    if (isMuted) {
      if (bgMusic) bgMusic.pause();
    } else {
      const music = getBgMusic();
      music.play().catch(() => {});
      hasStartedMusic = true;
    }
  }

  function selectTrack(trackKey) {
    const track = MUSIC_TRACKS[trackKey];
    if (!track) return;
    currentTrackKey = trackKey;

    if (musicTrackName) musicTrackName.textContent = track.label;
    musicOptions.forEach(opt => opt.classList.toggle('active', opt.dataset.track === trackKey));

    // Unmute automatically when user explicitly chooses a track
    if (isMuted) {
      isMuted = false;
      if (musicMuteBtn && audioStateIcon) {
        musicMuteBtn.classList.remove('is-muted');
        audioStateIcon.textContent = '🔊';
      }
    }

    const music = getBgMusic();
    music.pause();
    music.src = track.src;
    music.load();
    music.play().then(() => {
      hasStartedMusic = true;
      if (typeof track.hookStart === 'number') {
        music.currentTime = track.hookStart;
      }
    }).catch(() => {});

    if (musicDropdown) musicDropdown.classList.remove('is-open');
    showToast(`🎧 Playing: ${track.label}`);
  }

  if (musicMuteBtn) {
    musicMuteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMute();
    });
  }

  if (musicNextBtn) {
    musicNextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      playNextTrack();
    });
  }

  if (musicMenuBtn && musicDropdown) {
    musicMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      musicDropdown.classList.toggle('is-open');
    });

    document.addEventListener('click', (e) => {
      if (!musicDropdown.contains(e.target) && e.target !== musicMenuBtn) {
        musicDropdown.classList.remove('is-open');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && musicDropdown.classList.contains('is-open')) {
        musicDropdown.classList.remove('is-open');
      }
    });
  }

  musicOptions.forEach(opt => {
    opt.addEventListener('click', (e) => {
      e.stopPropagation();
      selectTrack(opt.dataset.track);
    });
  });

  // 2. High-Fidelity Physical Paper Tear Sound Synthesizer
  let audioCtx = null;
  function getAudioContext() {
    if (!audioCtx) {
      const AudioClass = window.AudioContext || window.webkitAudioContext;
      if (AudioClass) audioCtx = new AudioClass();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playRealPaperTearSound() {
    // Play paper tear SFX only when background music is muted/off
    if (!isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const duration = 0.24;
      const sr = ctx.sampleRate;
      const bufferSize = Math.floor(sr * duration);
      const buffer = ctx.createBuffer(1, bufferSize, sr);
      const output = buffer.getChannelData(0);

      // Realistic dry paper rip: high-frequency noise + irregular stuttering fiber-snap bursts
      let burstEnv = 0;
      let burstHold = 0;
      for (let i = 0; i < bufferSize; i++) {
        const t = i / sr;
        const progress = i / bufferSize;

        // Irregular micro-bursts (simulates individual paper fibers snapping at ~45-85 Hz)
        if (burstHold <= 0) {
          burstEnv = Math.random() > 0.35 ? (0.4 + Math.random() * 0.6) : 0.12;
          burstHold = Math.floor(sr * (0.004 + Math.random() * 0.011));
        }
        burstHold--;

        const white = Math.random() * 2 - 1;
        // Fast attack (12ms), crisp sustained rip, quick natural tail
        const attack = Math.min(1, t / 0.012);
        const tail = Math.pow(1 - progress, 1.35);
        output[i] = white * burstEnv * attack * tail;
      }

      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = buffer;

      // Remove muddy bass (< 1800 Hz) so it sounds crisp & papery, never like a low whoosh
      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.setValueAtTime(1800, ctx.currentTime);

      // Emphasize papery crackle band around 3.6 kHz
      const presence = ctx.createBiquadFilter();
      presence.type = 'peaking';
      presence.frequency.setValueAtTime(3600, ctx.currentTime);
      presence.Q.setValueAtTime(1.4, ctx.currentTime);
      presence.gain.setValueAtTime(7, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.45, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

      noiseNode.connect(highpass);
      highpass.connect(presence);
      presence.connect(gain);
      gain.connect(ctx.destination);

      noiseNode.start();
    } catch (e) {}
  }

  // Realistic Vintage Twin-Bell Telephone Ring ("trrring... trrring!")
  function playPhoneRing() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const triggerBellBurst = (startOffset, burstDur) => {
        const start = ctx.currentTime + startOffset;
        const end = start + burstDur;

        // Inharmonic metallic brass bell partials
        const freqs = [1220, 2480, 3690];
        const master = ctx.createGain();
        master.gain.setValueAtTime(0.0001, start);
        master.gain.linearRampToValueAtTime(0.22, start + 0.02);
        master.gain.setValueAtTime(0.22, end - 0.05);
        master.gain.exponentialRampToValueAtTime(0.0001, end);

        // Mechanical clapper hammer AM modulation (~22 Hz strikes)
        const hammerLfo = ctx.createOscillator();
        const hammerDepth = ctx.createGain();
        hammerLfo.type = 'triangle';
        hammerLfo.frequency.setValueAtTime(22, start);
        hammerDepth.gain.setValueAtTime(0.16, start);
        hammerLfo.connect(hammerDepth);
        hammerDepth.connect(master.gain);

        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = idx === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(f, start);
          g.gain.setValueAtTime(idx === 0 ? 0.6 : idx === 1 ? 0.35 : 0.2, start);
          osc.connect(g);
          g.connect(master);
          osc.start(start);
          osc.stop(end + 0.02);
        });

        master.connect(ctx.destination);
        hammerLfo.start(start);
        hammerLfo.stop(end + 0.02);
      };

      // Classic double ring cadence
      triggerBellBurst(0, 0.42);
      triggerBellBurst(0.56, 0.44);
    } catch (e) {}
  }

  // Mobile Haptic Vibration helper
  function triggerHaptic(pattern) {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      if (navigator.userActivation && !navigator.userActivation.hasActive) return;
      try { navigator.vibrate(pattern); } catch (e) {}
    }
  }

  if (phoneHang) {
    phoneHang.addEventListener('click', () => {
      startMusic();
      triggerHaptic([40, 30, 40]);
      phoneHang.style.animation = 'none';
      void phoneHang.offsetWidth;
      phoneHang.style.animation = 'telephonePendulum 0.8s ease-in-out infinite';
      playPhoneRing();
      setTimeout(() => {
        phoneHang.style.animation = 'telephonePendulum 4s ease-in-out infinite';
      }, 1600);
    });
  }

  // Nav target mapping
  const navTargetMap = {
    0: 0,
    1: 1,
    2: 2,
    3: 3, 4: 3, 5: 3,
    6: 6,
    7: 7,
    8: 8,
    9: 9
  };

  // Build dots
  const dots = slides.map((_, i) => {
    const d = document.createElement('button');
    d.className = 'd-dot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', `Go to slide ${i + 1}`);
    d.addEventListener('click', () => {
      startMusic();
      goToSlide(i);
    });
    dotsContainer.appendChild(d);
    return d;
  });

  function updateIndicator(idx) {
    const num = String(idx + 1).padStart(2, '0');
    const tot = String(slides.length).padStart(2, '0');
    slideIndicator.textContent = `${num} / ${tot} ▾`;

    const progressFill = document.getElementById('deckProgressFill');
    if (progressFill) {
      progressFill.style.width = `${((idx + 1) / slides.length) * 100}%`;
    }

    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
    document.querySelectorAll('.slide-map-card').forEach(card => {
      card.classList.toggle('is-current', Number(card.dataset.jump) === idx);
    });

    const mappedTarget = navTargetMap[idx];
    navBtns.forEach(btn => {
      const target = Number(btn.dataset.slide);
      btn.classList.toggle('active', target === mappedTarget);
    });
  }

  function countUpNumbers(slideEl) {
    const nums = slideEl.querySelectorAll('.stat-val');
    nums.forEach(n => {
      const target = Number(n.dataset.target || 0);
      let val = 0;
      const step = Math.max(1, Math.round(target / 25));
      const interval = setInterval(() => {
        val += step;
        if (val >= target) {
          n.textContent = target;
          clearInterval(interval);
        } else {
          n.textContent = val;
        }
      }, 30);
    });
  }

  const SLIDE_SLUGS = [
    'cover',
    'about',
    'tech',
    'sudo-spandr',
    'voxtrace',
    'pyverse',
    'workflow',
    'engineering',
    'systems',
    'connect'
  ];

  const SLUG_ALIASES = {
    projects: 3,
    work: 3,
    skills: 2,
    contact: 9
  };

  function getSlideIndexFromHash() {
    const hash = window.location.hash.replace(/^#/, '').toLowerCase();
    if (!hash) return 0;
    const directIdx = SLIDE_SLUGS.indexOf(hash);
    if (directIdx !== -1) return directIdx;
    if (hash in SLUG_ALIASES) return SLUG_ALIASES[hash];
    return 0;
  }

  function hideExploreHint() {
    const hint = document.getElementById('exploreHint');
    if (hint && !hint.classList.contains('is-hidden')) {
      hint.classList.add('is-hidden');
    }
  }

  function goToSlide(targetIdx, options = {}) {
    const { skipHistory = false, instant = false } = options;
    const nextIdx = (targetIdx + slides.length) % slides.length;
    if (nextIdx === currentIndex && !instant) return;
    if (isTransitioning && !instant) return;

    hideExploreHint();

    if (!skipHistory && SLIDE_SLUGS[nextIdx]) {
      history.pushState({ slide: nextIdx }, '', `#${SLIDE_SLUGS[nextIdx]}`);
    }

    if (instant) {
      slides[currentIndex].classList.remove('active');
      currentIndex = nextIdx;
      slides[currentIndex].classList.add('active');
      updateIndicator(currentIndex);
      return;
    }

    isTransitioning = true;
    wipeCurtain.classList.remove('wipe-running');
    void wipeCurtain.offsetWidth;
    wipeCurtain.classList.add('wipe-running');

    // Real Paper Tear sound (only when muted) + subtle mobile haptic
    playRealPaperTearSound();
    triggerHaptic(12);

    setTimeout(() => {
      slides[currentIndex].classList.remove('active');
      currentIndex = nextIdx;
      slides[currentIndex].classList.add('active');
      updateIndicator(currentIndex);

      if (slides[currentIndex].classList.contains('slide-presentation')) {
        countUpNumbers(slides[currentIndex]);
      }
    }, 220);

    setTimeout(() => {
      wipeCurtain.classList.remove('wipe-running');
      isTransitioning = false;
    }, 500);

    resetAutoPlay();
  }

  function nextSlide() { goToSlide(currentIndex + 1); }
  function prevSlide() { goToSlide(currentIndex - 1); }

  function startAutoPlay() {
    stopAutoPlay();
    if (!isAutoPlaying) return;
    autoTimer = setInterval(nextSlide, SLIDE_INTERVAL);
  }

  function stopAutoPlay() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function resetAutoPlay() {
    if (isAutoPlaying) startAutoPlay();
  }

  function toggleAutoPlay() {
    startMusic();
    isAutoPlaying = !isAutoPlaying;
    autoPlayToggle.classList.toggle('paused', !isAutoPlaying);
    autoPlayToggle.querySelector('.auto-label').textContent = isAutoPlaying ? 'Auto Slide' : 'Paused';
    if (isAutoPlaying) startAutoPlay();
    else stopAutoPlay();
  }

  // Resume Button Click Handler (Opens resume.pdf directly in new tab)
  const resumeBtn = document.getElementById('resumeBtn');
  if (resumeBtn) {
    resumeBtn.addEventListener('click', () => {
      startMusic();
      showToast('📄 Opening Saif\'s Resume (PDF)...');
    });
  }

  function showToast(msg) {
    let toast = document.querySelector('.toast-notice');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast-notice';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3500);
  }

  // Event Listeners
  prevBtn.addEventListener('click', () => { startMusic(); prevSlide(); });
  nextBtn.addEventListener('click', () => { startMusic(); nextSlide(); });
  autoPlayToggle.addEventListener('click', toggleAutoPlay);

  navBtns.forEach(b => {
    b.addEventListener('click', () => {
      startMusic();
      const target = Number(b.dataset.slide);
      if (!Number.isNaN(target)) goToSlide(target);
    });
  });

  document.addEventListener('keydown', (e) => {
    const inInput = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);
    if (inInput) return;

    startMusic();
    if (e.key === 'ArrowRight') nextSlide();
    else if (e.key === 'ArrowLeft') prevSlide();
    else if (e.key === ' ') {
      e.preventDefault();
      toggleAutoPlay();
    }
  });

  // Trackpad / Mouse Wheel Slide Navigation (with modal & scroll guards)
  let lastWheelTime = 0;
  window.addEventListener('wheel', (e) => {
    const projectModalEl = document.getElementById('projectModal');
    const devTerminalEl = document.getElementById('devTerminalModal');
    if (projectModalEl?.classList.contains('is-open') || devTerminalEl?.classList.contains('is-open')) {
      return;
    }

    // Do not hijack scroll if active slide has internal vertical scroll room
    const activeSlide = slides[currentIndex];
    if (activeSlide && activeSlide.scrollHeight > activeSlide.clientHeight + 8) {
      const atTop = activeSlide.scrollTop <= 2;
      const atBottom = activeSlide.scrollTop + activeSlide.clientHeight >= activeSlide.scrollHeight - 2;
      if ((e.deltaY < 0 && !atTop) || (e.deltaY > 0 && !atBottom)) return;
    }

    const now = performance.now();
    if (now - lastWheelTime < 700 || Math.abs(e.deltaY) < 28) return;
    lastWheelTime = now;

    startMusic();
    if (e.deltaY > 0) nextSlide();
    else prevSlide();
  }, { passive: true });

  // Browser Back / Forward support via URL Hash
  window.addEventListener('popstate', () => {
    const targetIdx = getSlideIndexFromHash();
    goToSlide(targetIdx, { skipHistory: true });
  });

  // Enable audio context & start music on first user touch / click anywhere
  const enableAudioEvents = ['click', 'touchstart', 'keydown'];
  enableAudioEvents.forEach(evt => {
    document.addEventListener(evt, () => {
      startMusic();
      getAudioContext();
    }, { once: true });
  });

  // Start at hash slide if provided (e.g., #connect, #projects)
  const initialIdx = getSlideIndexFromHash();
  if (initialIdx !== 0) {
    goToSlide(initialIdx, { skipHistory: true, instant: true });
  } else {
    updateIndicator(0);
  }
  startAutoPlay();
  window.goToSlide = goToSlide;
  window.showToast = showToast;
  window.triggerHaptic = triggerHaptic;
  window.pauseAutoPlay = () => { if (isAutoPlaying) toggleAutoPlay(); };
})();


  // ====================================================
  // 3. CUSTOM FLUID CURSOR & INTERACTIVE TORN PAPER PARTICLES
  // ====================================================
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  const canvas = document.getElementById('particlesCanvas');

  if (cursorDot && cursorRing && canvas && window.matchMedia('(any-pointer: fine)').matches) {
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    let mouseX = width / 2;
    let mouseY = height / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let particles = [];
    const colors = ['#8C1D28', '#D49A3A', '#FFFDF8', '#A5222E', '#F4F2EC'];

    class PaperParticle {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        // Irregular tiny paper scrap dimensions
        this.w = Math.random() * 6 + 3;
        this.h = Math.random() * 4 + 2;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.vx = (Math.random() - 0.5) * 3.5;
        this.vy = (Math.random() - 0.5) * 3.5 + 0.6; // subtle gravity
        this.rotation = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 0.18;
        this.alpha = 1;
        this.decay = Math.random() * 0.025 + 0.015;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotSpeed;
        this.alpha -= this.decay;
      }

      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.fillStyle = this.color;
        // Draw irregular tiny torn fiber polygon
        ctx.beginPath();
        ctx.moveTo(-this.w / 2, -this.h / 2);
        ctx.lineTo(this.w / 2, -this.h / 3);
        ctx.lineTo(this.w / 3, this.h / 2);
        ctx.lineTo(-this.w / 2, this.h / 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    let lastSpawn = 0;
    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;

      // Spawn paper particles on cursor movement (throttled)
      const now = performance.now();
      if (now - lastSpawn > 32) {
        for (let i = 0; i < 2; i++) {
          particles.push(new PaperParticle(mouseX, mouseY));
        }
        lastSpawn = now;
      }
    });

    // Particle burst on click
    window.addEventListener('click', (e) => {
      for (let i = 0; i < 18; i++) {
        particles.push(new PaperParticle(e.clientX, e.clientY));
      }
    });

    // Hover detection for interactive targets
    const interactiveSelectors = 'a, button, .nav-btn, .tool-tile, .logo-card, .bento-cell, .vintage-phone-hang, .poster-tile, .c-card, .flyer-card';
    document.querySelectorAll(interactiveSelectors).forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover-active'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover-active'));
    });

    // Smooth fluid animation loop with idle sleeping to save battery & CPU
    let isLoopRunning = false;
    function animateCursorAndParticles() {
      // Ring follows mouse with smooth lerp
      const dx = mouseX - ringX;
      const dy = mouseY - ringY;
      ringX += dx * 0.18;
      ringY += dy * 0.18;
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;

      // Render canvas particles
      ctx.clearRect(0, 0, width, height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.update();
        p.draw();
        if (p.alpha <= 0) {
          particles.splice(i, 1);
        }
      }

      // If particles active or ring still settling, keep loop alive; otherwise sleep
      if (particles.length > 0 || Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        requestAnimationFrame(animateCursorAndParticles);
        isLoopRunning = true;
      } else {
        isLoopRunning = false;
      }
    }

    function wakeLoop() {
      if (!isLoopRunning) {
        isLoopRunning = true;
        requestAnimationFrame(animateCursorAndParticles);
      }
    }

    window.addEventListener('mousemove', () => wakeLoop(), { passive: true });
    window.addEventListener('click', () => wakeLoop(), { passive: true });
    wakeLoop();
  }


  // ====================================================
  // OPTION 2: PROJECT LIVE PREVIEW MODALS LOGIC
  // ====================================================
  const projectData = {
    spandr: {
      title: 'sudo spandr',
      tag: 'AI EMAIL THREAT DETECTION & FORENSICS',
      url: 'https://sudospandrsce.vercel.app/#/overview',
      previewImg: 'spandr-preview.webp',
      embedBlocked: true,
      desc: 'AI-Powered Email Threat Detection & Forensic Intelligence Platform — selected at the college-level hackathon. Contributed to UI/UX research, interface planning, technical research, and solution design.',
      stack: ['AI Threat Detection', 'UI/UX Research', 'Interface Planning', 'Hackathon Selected', 'Vercel Live']
    },
    voxtrace: {
      title: 'voxtrace',
      tag: 'VOICE ANALYSIS PLATFORM · PROTOTYPE',
      url: 'https://voxtrace.vercel.app/',
      previewImg: 'voxtrace-preview.webp',
      embedBlocked: true,
      desc: 'Voice Analysis Platform (Prototype) — contributed to frontend interface development, UI/UX exploration, project research, and structured documentation.',
      stack: ['Voice Analysis', 'Interface Dev', 'UI/UX Exploration', 'Documentation', 'Vercel Live']
    },
    pyverse: {
      title: 'pyverse ai tutor',
      tag: 'INTERACTIVE PYTHON LEARNING PLATFORM',
      url: 'https://pyversesaif.vercel.app/',
      desc: 'Interactive Python Learning Platform designed and integrated by Saif Ahmad — combining structured Python learning workflows, clean UX, and AI-assisted development.',
      stack: ['Python Learning', 'AI-Assisted Dev', 'Interactive UX', 'Web Integration', 'Vercel Edge']
    }
  };

  const projectModal = document.getElementById('projectModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalProjectTitle = document.getElementById('modalProjectTitle');
  const modalTag = document.getElementById('modalTag');
  const modalUrlPill = document.getElementById('modalUrlPill');
  const modalDesc = document.getElementById('modalDesc');
  const modalTechChips = document.getElementById('modalTechChips');
  const modalIframe = document.getElementById('modalIframe');
  const modalPreviewImg = document.getElementById('modalPreviewImg');
  const modalLoader = document.getElementById('modalLoader');
  const modalFallback = document.getElementById('modalFallback');
  const modalFallbackText = document.getElementById('modalFallbackText');
  const modalFallbackLink = document.getElementById('modalFallbackLink');
  const modalLaunchBtn = document.getElementById('modalLaunchBtn');
  const modalGithubBtn = document.getElementById('modalGithubBtn');
  const modalPrevBtn = document.getElementById('modalPrevBtn');
  const modalNextBtn = document.getElementById('modalNextBtn');
  const projectKeys = Object.keys(projectData);
  let currentProjectKey = projectKeys[0];
  let modalLoadTimer = null;

  function openProjectModal(key) {
    const data = projectData[key];
    if (!data) return;
    currentProjectKey = key;

    modalProjectTitle.textContent = data.title;
    modalTag.textContent = data.tag;
    modalUrlPill.textContent = data.url;
    modalDesc.textContent = data.desc;
    modalLaunchBtn.href = data.url;
    if (modalGithubBtn) modalGithubBtn.href = data.github || 'https://github.com/Saifahmad-crypto';

    // Populate tech chips
    modalTechChips.innerHTML = '';
    data.stack.forEach(tech => {
      const chip = document.createElement('span');
      chip.className = 'tech-chip-item';
      chip.textContent = tech;
      modalTechChips.appendChild(chip);
    });

    // Lazy-load live iframe only when modal opens, with small loader & fallback
    clearTimeout(modalLoadTimer);
    if (modalFallback) {
      modalFallback.hidden = true;
      modalFallback.classList.remove('is-banner');
    }
    if (modalFallbackLink) modalFallbackLink.href = data.url;

    if (data.embedBlocked && data.previewImg && modalPreviewImg) {
      modalIframe.onload = null;
      modalIframe.onerror = null;
      modalIframe.removeAttribute('src');
      modalPreviewImg.src = data.previewImg;
      modalPreviewImg.alt = `${data.title} preview screenshot`;
      modalPreviewImg.hidden = false;
      if (modalLoader) modalLoader.classList.add('is-hidden');
      if (modalFallbackText) modalFallbackText.textContent = 'Direct iframe embed is restricted by this app — preview shown above.';
      if (modalFallback) {
        modalFallback.classList.add('is-banner');
        modalFallback.hidden = false;
      }
    } else {
      if (modalPreviewImg) {
        modalPreviewImg.hidden = true;
        modalPreviewImg.removeAttribute('src');
      }
      if (modalFallbackText) modalFallbackText.textContent = 'Live preview couldn\u2019t load inside this frame.';
      if (modalLoader) modalLoader.classList.remove('is-hidden');

      const showPreviewFallback = () => {
        clearTimeout(modalLoadTimer);
        if (modalLoader) modalLoader.classList.add('is-hidden');
        if (modalFallback) modalFallback.hidden = false;
      };

      modalIframe.onload = () => {
        clearTimeout(modalLoadTimer);
        if (modalLoader) modalLoader.classList.add('is-hidden');
        if (modalFallback) modalFallback.hidden = true;
      };
      modalIframe.onerror = showPreviewFallback;
      modalLoadTimer = setTimeout(showPreviewFallback, 7000);
      modalIframe.src = data.url;
    }

    projectModal.classList.add('is-open');
    projectModal.setAttribute('aria-hidden', 'false');

    // Pause autoplay during modal inspection
    if (typeof window.pauseAutoPlay === 'function') {
      window.pauseAutoPlay();
    }
  }

  function stepProjectModal(delta) {
    const idx = projectKeys.indexOf(currentProjectKey);
    const nextIdx = (idx + delta + projectKeys.length) % projectKeys.length;
    openProjectModal(projectKeys[nextIdx]);
  }

  if (modalPrevBtn) modalPrevBtn.addEventListener('click', () => stepProjectModal(-1));
  if (modalNextBtn) modalNextBtn.addEventListener('click', () => stepProjectModal(1));

  function closeProjectModal() {
    clearTimeout(modalLoadTimer);
    projectModal.classList.remove('is-open');
    projectModal.setAttribute('aria-hidden', 'true');
    modalIframe.onload = null;
    modalIframe.onerror = null;
    modalIframe.removeAttribute('src');
    if (modalPreviewImg) {
      modalPreviewImg.hidden = true;
      modalPreviewImg.removeAttribute('src');
    }
    if (modalFallback) {
      modalFallback.hidden = true;
      modalFallback.classList.remove('is-banner');
    }
  }

  // Bind clicks for modal triggers
  document.querySelectorAll('[data-project]').forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const pKey = trigger.dataset.project;
      openProjectModal(pKey);
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeProjectModal);
  if (projectModal) {
    projectModal.addEventListener('click', (e) => {
      if (e.target === projectModal) closeProjectModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && projectModal && projectModal.classList.contains('is-open')) {
      closeProjectModal();
    }
  });


  // ====================================================
  // MOBILE TOUCH SWIPE SUPPORT (LEFT / RIGHT SWIPE)
  // ====================================================
  let touchStartX = 0;
  let touchStartY = 0;

  document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    const deltaX = e.changedTouches[0].screenX - touchStartX;
    const deltaY = e.changedTouches[0].screenY - touchStartY;

    // Detect horizontal swipe if deltaX is significantly larger than vertical scroll
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
      startMusic();
      if (deltaX < 0) {
        nextSlide(); // Swipe left -> Next slide
      } else {
        prevSlide(); // Swipe right -> Previous slide
      }
    }
  }, { passive: true });


  // ====================================================
  // OPTIONS 3 & 4 LOGIC: DIRECT GMAIL FORM (FORMSUBMIT) & CLIPBOARD API
  // ====================================================
  // 1. One-Click Clipboard Copy Buttons
  document.querySelectorAll('.copy-mini-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const text = btn.dataset.copy;
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        triggerHaptic(20);
        showToast(`📋 Copied: ${text}`);
      } catch (err) {
        showToast(`ℹ️ ${text}`);
      }
    });
  });

  // 2. Direct Contact Form (Sends directly to saif4ahmad30@gmail.com via FormSubmit AJAX, with WhatsApp fallback)
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const honey = document.getElementById('contactHoney');
      if (honey && honey.value) {
        contactForm.reset();
        return;
      }
      const name = document.getElementById('senderName').value.trim();
      const email = document.getElementById('senderEmail').value.trim();
      const msg = document.getElementById('senderMsg').value.trim();
      const submitBtn = contactForm.querySelector('.form-submit-btn');

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'SENDING... ⏳';
      }

      try {
        const res = await fetch('https://formsubmit.co/ajax/saif4ahmad30@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            name,
            email,
            message: msg,
            _subject: `Portfolio Message from ${name}`
          })
        });

        if (res.ok) {
          triggerHaptic([25, 40, 25]);
          showToast('✅ Message sent directly to Saif\'s Gmail!');
          const stamp = document.getElementById('paperDeliveredStamp');
          if (stamp) {
            stamp.classList.add('is-stamped');
            setTimeout(() => stamp.classList.remove('is-stamped'), 3600);
          }
          contactForm.reset();
        } else {
          throw new Error('FormSubmit response not ok');
        }
      } catch (err) {
        // Fallback to WhatsApp if offline or blocked
        const encodedMsg = encodeURIComponent(`Hi Saif, my name is ${name} (${email}). Message: ${msg}`);
        const waUrl = `https://wa.me/919472003550?text=${encodedMsg}`;
        showToast('💬 Opening WhatsApp to send your message directly...');
        setTimeout(() => {
          window.open(waUrl, '_blank');
          contactForm.reset();
        }, 800);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send Message →';
        }
      }
    });
  }

  // ====================================================
  // DYNAMIC TAB TITLE ANIMATION ON TAB SWITCH
  // ====================================================
  const originalTitle = document.title;
  const awayTitles = [
    'Saif is coding... 🚀',
    'Come back to see projects! 👋'
  ];
  let awayTitleIdx = 0;
  let awayTitleTimer = null;

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      document.title = awayTitles[awayTitleIdx];
      awayTitleTimer = setInterval(() => {
        awayTitleIdx = (awayTitleIdx + 1) % awayTitles.length;
        document.title = awayTitles[awayTitleIdx];
      }, 2200);
    } else {
      clearInterval(awayTitleTimer);
      awayTitleTimer = null;
      document.title = originalTitle;
    }
  });

  // ====================================================
  // LIVE GITHUB STATS & REPOS FETCHER (WITH 20-MIN CACHE)
  // ====================================================
  const ghReposEl = document.getElementById('ghReposCount');
  const ghTopLangEl = document.getElementById('ghTopLang');
  const ghStarsEl = document.getElementById('ghStarsCount');
  const ghStarsLabelEl = document.getElementById('ghStarsLabel');
  const ghLatestRepoEl = document.getElementById('ghLatestRepo');

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function applyGitHubStats(user, repos) {
    if (user && typeof user.public_repos === 'number' && user.public_repos > 0 && ghReposEl) {
      ghReposEl.textContent = `${user.public_repos}+`;
    }
    if (!Array.isArray(repos) || repos.length === 0) return;

    const langCounts = {};
    let totalStars = 0;
    repos.forEach(r => {
      totalStars += r.stargazers_count || 0;
      if (r.language) langCounts[r.language] = (langCounts[r.language] || 0) + 1;
    });

    const topLangs = Object.entries(langCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(x => x[0]);

    if (ghTopLangEl && topLangs.length > 0) {
      ghTopLangEl.textContent = topLangs.join(' / ');
    }
    if (ghStarsEl && ghStarsLabelEl && totalStars > 0) {
      ghStarsEl.textContent = `${totalStars} ★`;
      ghStarsLabelEl.textContent = 'GitHub Stars';
    }
    if (ghLatestRepoEl && repos[0]?.name) {
      ghLatestRepoEl.innerHTML = `<span class="dot-streak"></span> Latest Push: <strong>${escapeHtml(repos[0].name)}</strong>`;
    }
  }

  if (ghReposEl) {
    const GH_CACHE_KEY = 'saif_gh_stats_v1';
    const GH_CACHE_TTL = 20 * 60 * 1000;
    let usedFreshCache = false;

    try {
      const cached = JSON.parse(localStorage.getItem(GH_CACHE_KEY) || 'null');
      if (cached && Date.now() - cached.ts < GH_CACHE_TTL) {
        applyGitHubStats(cached.user, cached.repos);
        usedFreshCache = true;
      }
    } catch (_) {}

    if (!usedFreshCache) {
      Promise.all([
        fetch('https://api.github.com/users/Saifahmad-crypto').then(r => (r.ok ? r.json() : null)),
        fetch('https://api.github.com/users/Saifahmad-crypto/repos?sort=updated&per_page=10').then(r => (r.ok ? r.json() : null))
      ])
        .then(([user, repos]) => {
          applyGitHubStats(user, repos);
          if (user || repos) {
            try {
              localStorage.setItem(GH_CACHE_KEY, JSON.stringify({ ts: Date.now(), user, repos }));
            } catch (_) {}
          }
        })
        .catch(() => {});
    }
  }

  // ====================================================
  // INTERACTIVE DEV TERMINAL (Ctrl+K, ~, or >_ Button)
  // ====================================================
  const terminalModal = document.getElementById('devTerminalModal');
  const openTerminalBtn = document.getElementById('openTerminalBtn');
  const closeTerminalBtn = document.getElementById('closeTerminalBtn');
  const closeTerminalDot = document.getElementById('closeTerminalDot');
  const terminalForm = document.getElementById('terminalForm');
  const terminalInput = document.getElementById('terminalInput');
  const terminalOutput = document.getElementById('terminalOutput');

  function openTerminal() {
    if (!terminalModal) return;
    terminalModal.classList.add('is-open');
    terminalModal.setAttribute('aria-hidden', 'false');
    setTimeout(() => { if (terminalInput) terminalInput.focus(); }, 60);
  }

  function closeTerminal() {
    if (!terminalModal) return;
    terminalModal.classList.remove('is-open');
    terminalModal.setAttribute('aria-hidden', 'true');
  }

  function appendTermLine(html, cls = '') {
    if (!terminalOutput) return;
    const div = document.createElement('div');
    div.className = `t-line ${cls}`.trim();
    div.innerHTML = html;
    terminalOutput.appendChild(div);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  if (openTerminalBtn) openTerminalBtn.addEventListener('click', openTerminal);
  if (closeTerminalBtn) closeTerminalBtn.addEventListener('click', closeTerminal);
  if (closeTerminalDot) closeTerminalDot.addEventListener('click', closeTerminal);
  if (terminalModal) {
    terminalModal.addEventListener('click', (e) => {
      if (e.target === terminalModal) closeTerminal();
    });
  }

  document.addEventListener('keydown', (e) => {
    const isInput = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      terminalModal?.classList.contains('is-open') ? closeTerminal() : openTerminal();
    } else if ((e.key === '`' || e.key === '~') && !isInput) {
      e.preventDefault();
      terminalModal?.classList.contains('is-open') ? closeTerminal() : openTerminal();
    } else if (e.key === 'Escape' && terminalModal?.classList.contains('is-open')) {
      closeTerminal();
    }
  });

  if (terminalForm && terminalInput) {
    terminalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = terminalInput.value.trim();
      terminalInput.value = '';
      if (!raw) return;

      appendTermLine(`<span class="t-ok">saif@dev:~$</span> ${escapeHtml(raw)}`);
      const parts = raw.toLowerCase().split(/\s+/);
      const cmd = parts[0];

      switch (cmd) {
        case 'help':
          appendTermLine('Available commands: <span class="t-cmd">whoami</span>, <span class="t-cmd">skills</span>, <span class="t-cmd">projects</span>, <span class="t-cmd">github</span>, <span class="t-cmd">contact</span>, <span class="t-cmd">goto &lt;1-10&gt;</span>, <span class="t-cmd">clear</span>, <span class="t-cmd">exit</span>');
          break;
        case 'whoami':
          appendTermLine('<span class="t-ok">Saif Ahmad</span> — 1st-Year B.Tech CSE Undergrad (Supaul Engineering College, BEU) | Class XII: 82.8% (AMU).');
          break;
        case 'skills':
          appendTermLine('Stack: <span class="t-cmd">C Programming, Python (learning, built PyVerse), HTML5, CSS3, JavaScript, Git/GitHub, VS Code, Vercel</span>. Exploring Cybersecurity &amp; AI-Assisted Dev.');
          break;
        case 'projects':
          appendTermLine('1. <span class="t-cmd">sudo spandr</span> — AI Email Threat Detection &amp; Forensics (sudospandrsce.vercel.app)');
          appendTermLine('2. <span class="t-cmd">voxtrace</span> — Voice Analysis Platform Prototype (voxtrace.vercel.app)');
          appendTermLine('3. <span class="t-cmd">pyverse ai tutor</span> — Interactive Python Learning Platform (pyversesaif.vercel.app)');
          break;
        case 'github':
          appendTermLine('GitHub: <span class="t-accent">github.com/Saifahmad-crypto</span> (Public Repos: ' + (ghReposEl ? ghReposEl.textContent : '3+') + ')');
          break;
        case 'contact':
          appendTermLine('Email: <span class="t-cmd">saif4ahmad30@gmail.com</span>');
          break;
        case 'goto': {
          const num = parseInt(parts[1], 10);
          const totalSlides = document.querySelectorAll('.p-slide').length;
          if (!Number.isNaN(num) && num >= 1 && num <= totalSlides) {
            goToSlide(num - 1);
            appendTermLine(`Jumping to slide ${num}...`, 't-ok');
          } else {
            appendTermLine(`Usage: goto <1-${totalSlides}>`, 't-err');
          }
          break;
        }
        case 'clear':
          if (terminalOutput) terminalOutput.innerHTML = '';
          break;
        case 'exit':
          closeTerminal();
          break;
        default:
          appendTermLine(`Command not found: ${escapeHtml(cmd)}. Type <span class="t-cmd">help</span>.`, 't-err');
      }
    });
  }

  // ====================================================
  // QUICK SLIDE MAP DRAWER (Click 01/10 or press G)
  // ====================================================
  const slideMapModal = document.getElementById('slideMapModal');
  const closeSlideMapBtn = document.getElementById('closeSlideMapBtn');
  const slideIndicatorBtn = document.getElementById('slideIndicator');

  function openSlideMap() {
    if (!slideMapModal) return;
    slideMapModal.classList.add('is-open');
    slideMapModal.setAttribute('aria-hidden', 'false');
  }

  function closeSlideMap() {
    if (!slideMapModal) return;
    slideMapModal.classList.remove('is-open');
    slideMapModal.setAttribute('aria-hidden', 'true');
  }

  if (slideIndicatorBtn) slideIndicatorBtn.addEventListener('click', openSlideMap);
  if (closeSlideMapBtn) closeSlideMapBtn.addEventListener('click', closeSlideMap);
  if (slideMapModal) {
    slideMapModal.addEventListener('click', (e) => {
      if (e.target === slideMapModal) closeSlideMap();
    });
  }

  document.querySelectorAll('.slide-map-card').forEach(card => {
    card.addEventListener('click', () => {
      const idx = Number(card.dataset.jump);
      closeSlideMap();
      if (!Number.isNaN(idx)) goToSlide(idx);
    });
  });

  document.addEventListener('keydown', (e) => {
    const isInput = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);
    if (e.key.toLowerCase() === 'g' && !isInput && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      slideMapModal?.classList.contains('is-open') ? closeSlideMap() : openSlideMap();
    } else if (e.key === 'Escape' && slideMapModal?.classList.contains('is-open')) {
      closeSlideMap();
    }
  });

  // ====================================================
  // ONE-TAP SHARE PORTFOLIO (Web Share API + Clipboard)
  // ====================================================
  async function handleSharePortfolio() {
    const shareUrl = `${window.location.origin}${window.location.pathname}`;
    const shareData = {
      title: 'Saif Ahmad — Developer Portfolio',
      text: 'Check out Saif Ahmad\'s interactive developer portfolio!',
      url: shareUrl
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      triggerHaptic(20);
      showToast('🔗 Portfolio link copied to clipboard!');
    } catch (_) {
      showToast(`🔗 ${shareUrl}`);
    }
  }

  const sharePortfolioBtn = document.getElementById('sharePortfolioBtn');
  if (sharePortfolioBtn) sharePortfolioBtn.addEventListener('click', handleSharePortfolio);
  document.querySelectorAll('[data-share-portfolio]').forEach(btn => {
    btn.addEventListener('click', handleSharePortfolio);
  });

  // ====================================================
  // SILENT IDLE PRELOAD FOR PROJECT SCREENSHOTS
  // ====================================================
  const preloadImages = () => {
    ['spandr-preview.webp', 'voxtrace-preview.webp', 'pyverse-preview.webp'].forEach(src => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });
  };
  if ('requestIdleCallback' in window) {
    requestIdleCallback(preloadImages, { timeout: 2500 });
  } else {
    setTimeout(preloadImages, 1500);
  }

  // ====================================================
  // TACTILE 2.5deg PAPER TILT ON DESKTOP HOVER
  // ====================================================
  if (window.matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
    document.querySelectorAll('.polaroid-frame, .project-showcase-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        const rx = (-ny * 5).toFixed(2);
        const ry = (nx * 5).toFixed(2);
        card.style.transform = `perspective(850px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // ====================================================
  // OFFLINE SERVICE WORKER REGISTRATION
  // ====================================================
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
