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
  const SLIDE_INTERVAL = 4000;

  // 1. Background Music (Boney M. - Rasputin) - Always ON
  const bgMusic = new Audio('rasputin.opus');
  bgMusic.loop = true;
  bgMusic.volume = 0.55;

  let hasStartedMusic = false;
  function startMusic() {
    if (hasStartedMusic) return;
    bgMusic.play().then(() => {
      hasStartedMusic = true;
    }).catch(() => {
      // Browsers require first user gesture to play audio
    });
  }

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
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const duration = 0.28;
      const bufferSize = ctx.sampleRate * duration;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);

      // Multi-frequency granular noise simulating paper fibers ripping
      let lastVal = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        // Brownian noise base with random spikes (fiber snaps)
        const fiberSnap = Math.random() > 0.94 ? (Math.random() * 2 - 1) * 1.5 : 0;
        lastVal = (lastVal + (0.05 * white)) / 1.05;
        output[i] = (lastVal * 0.7 + fiberSnap * 0.3);
        // Exponential fade-out envelope
        output[i] *= Math.pow(1 - (i / bufferSize), 2.2);
      }

      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = buffer;

      // Bandpass shaping for distinct crunchy paper sound
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1800, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + duration);
      filter.Q.setValueAtTime(3.2, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.42, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

      noiseNode.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noiseNode.start();
    } catch (e) {}
  }

  // Vintage Phone Ring
  function playPhoneRing() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(853, ctx.currentTime);
      osc2.frequency.setValueAtTime(960, ctx.currentTime);

      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 0.45);
      osc2.stop(ctx.currentTime + 0.45);
    } catch (e) {}
  }

  if (phoneHang) {
    phoneHang.addEventListener('click', () => {
      startMusic();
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
    slideIndicator.textContent = `${num} / ${tot}`;

    dots.forEach((d, i) => d.classList.toggle('active', i === idx));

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

  function goToSlide(targetIdx) {
    const nextIdx = (targetIdx + slides.length) % slides.length;
    if (nextIdx === currentIndex || isTransitioning) return;

    isTransitioning = true;
    wipeCurtain.classList.remove('wipe-running');
    void wipeCurtain.offsetWidth;
    wipeCurtain.classList.add('wipe-running');

    // Real Paper Tear sound
    playRealPaperTearSound();

    setTimeout(() => {
      slides[currentIndex].classList.remove('active');
      currentIndex = nextIdx;
      slides[currentIndex].classList.add('active');
      updateIndicator(currentIndex);

      if (slides[currentIndex].classList.contains('slide-presentation')) {
        countUpNumbers(slides[currentIndex]);
      }
    }, 300);

    setTimeout(() => {
      wipeCurtain.classList.remove('wipe-running');
      isTransitioning = false;
    }, 700);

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

  // Resume Button Click Handler (Polite feedback notice since resume is coming soon)
  const resumeBtn = document.getElementById('resumeBtn');
  if (resumeBtn) {
    resumeBtn.addEventListener('click', () => {
      startMusic();
      showToast('📄 Resume is currently being updated! Please connect via WhatsApp or Email.');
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
    startMusic();
    if (e.key === 'ArrowRight') nextSlide();
    else if (e.key === 'ArrowLeft') prevSlide();
    else if (e.key === ' ') {
      e.preventDefault();
      toggleAutoPlay();
    }
  });

  // Enable audio context & start music on first user touch / click anywhere
  const enableAudioEvents = ['click', 'touchstart', 'keydown'];
  enableAudioEvents.forEach(evt => {
    document.addEventListener(evt, () => {
      startMusic();
      getAudioContext();
    }, { once: true });
  });

  // Start
  updateIndicator(0);
  startAutoPlay();
})();
