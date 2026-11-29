(() => {
  const slides = Array.from(document.querySelectorAll('.p-slide'));
  const navBtns = Array.from(document.querySelectorAll('.nav-btn'));
  const wipeCurtain = document.getElementById('wipeCurtain');
  const prevBtn = document.getElementById('prevSlideBtn');
  const nextBtn = document.getElementById('nextSlideBtn');
  const autoPlayToggle = document.getElementById('autoPlayToggle');
  const soundToggle = document.getElementById('soundToggle');
  const slideIndicator = document.getElementById('slideIndicator');
  const dotsContainer = document.getElementById('dotsContainer');
  const phoneHang = document.getElementById('phoneHang');

  let currentIndex = 0;
  let isAutoPlaying = true;
  let autoTimer = null;
  let isTransitioning = false;
  let isSoundEnabled = true;
  const SLIDE_INTERVAL = 4200;

  // Web Audio Synthesizer for Paper Tear & Vintage Bell Sound Effects
  let audioCtx = null;
  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  // Realistic Paper Whoosh / Rip Sound Effect
  function playPaperTearSound() {
    if (!isSoundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const bufferSize = ctx.sampleRate * 0.22;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      // Generate brown/pink noise burst for crisp paper rip
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + (0.04 * white)) / 1.04;
        lastOut = data[i];
        // Decay envelope
        data[i] *= Math.pow(1 - (i / bufferSize), 1.8);
      }

      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = buffer;

      // Bandpass filter to mimic tactile physical paper friction
      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(1400, ctx.currentTime);
      bandpass.frequency.exponentialRampToValueAtTime(350, ctx.currentTime + 0.2);
      bandpass.Q.setValueAtTime(2.5, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.35, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.22);

      noiseNode.connect(bandpass);
      bandpass.connect(gain);
      gain.connect(ctx.destination);

      noiseNode.start();
    } catch (err) {
      // Audio autoplay policy fallback
    }
  }

  // Vintage Phone Ringing Bell Sound Effect on Phone Click
  function playPhoneRing() {
    if (!isSoundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(853, ctx.currentTime); // Standard vintage dual-tone
      osc2.frequency.setValueAtTime(960, ctx.currentTime);

      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 0.4);
      osc2.stop(ctx.currentTime + 0.4);
    } catch (e) {}
  }

  if (phoneHang) {
    phoneHang.addEventListener('click', () => {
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
    d.addEventListener('click', () => goToSlide(i));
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

    // Trigger crisp paper whoosh sound
    playPaperTearSound();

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
    isAutoPlaying = !isAutoPlaying;
    autoPlayToggle.classList.toggle('paused', !isAutoPlaying);
    autoPlayToggle.querySelector('.auto-label').textContent = isAutoPlaying ? 'Auto Slide' : 'Paused';
    if (isAutoPlaying) startAutoPlay();
    else stopAutoPlay();
  }

  function toggleSound() {
    isSoundEnabled = !isSoundEnabled;
    soundToggle.classList.toggle('muted', !isSoundEnabled);
    soundToggle.querySelector('.sound-icon').textContent = isSoundEnabled ? '🔊' : '🔇';
    soundToggle.querySelector('.sound-label').textContent = isSoundEnabled ? 'Sound ON' : 'Muted';
    if (isSoundEnabled) {
      getAudioContext();
      playPaperTearSound();
    }
  }

  // Event Listeners
  prevBtn.addEventListener('click', prevSlide);
  nextBtn.addEventListener('click', nextSlide);
  autoPlayToggle.addEventListener('click', toggleAutoPlay);
  if (soundToggle) soundToggle.addEventListener('click', toggleSound);

  navBtns.forEach(b => {
    b.addEventListener('click', () => {
      const target = Number(b.dataset.slide);
      if (!Number.isNaN(target)) goToSlide(target);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') nextSlide();
    else if (e.key === 'ArrowLeft') prevSlide();
    else if (e.key === ' ') {
      e.preventDefault();
      toggleAutoPlay();
    }
  });

  // Enable audio context on first user interaction
  document.addEventListener('click', () => {
    if (isSoundEnabled) getAudioContext();
  }, { once: true });

  // Start
  updateIndicator(0);
  startAutoPlay();
})();
