(() => {
  const slides = Array.from(document.querySelectorAll('.p-slide'));
  const wipeCurtain = document.getElementById('wipeCurtain');
  const playBtn = document.getElementById('playBtn');
  const progressDotsContainer = document.getElementById('progressDots');
  const laptopRig = document.querySelector('.laptop-rig');

  let currentIndex = 0;
  let isPlaying = true;
  let timer = null;
  const SLIDE_DURATION = 3200; // 3.2 seconds per slide matching reel cuts

  // Create progress dots
  const dots = slides.map((_, i) => {
    const d = document.createElement('div');
    d.className = 'p-dot' + (i === 0 ? ' active' : '');
    d.addEventListener('click', () => switchSlide(i));
    progressDotsContainer.appendChild(d);
    return d;
  });

  // Animated counters for Presentation bento
  function runCounters(slideEl) {
    const nums = slideEl.querySelectorAll('.count-num');
    nums.forEach(n => {
      const target = Number(n.dataset.val || 0);
      let curr = 0;
      const step = Math.max(1, Math.round(target / 20));
      const interval = setInterval(() => {
        curr += step;
        if (curr >= target) {
          n.textContent = target;
          clearInterval(interval);
        } else {
          n.textContent = curr;
        }
      }, 35);
    });
  }

  function switchSlide(targetIndex) {
    const nextIndex = (targetIndex + slides.length) % slides.length;
    if (nextIndex === currentIndex) return;

    // Trigger red torn paper wipe curtain transition
    wipeCurtain.classList.remove('wipe-active');
    void wipeCurtain.offsetWidth; // Force reflow
    wipeCurtain.classList.add('wipe-active');

    // Subtle 3D laptop tilt on slide turn
    if (laptopRig) {
      laptopRig.style.transform = `rotateX(9deg) rotateY(${Math.random() > 0.5 ? -4 : -2}deg) rotateZ(${Math.random() > 0.5 ? 1.5 : 0.5}deg) scale(0.99)`;
      setTimeout(() => {
        laptopRig.style.transform = 'rotateX(8deg) rotateY(-3deg) rotateZ(1deg) scale(1)';
      }, 400);
    }

    // Switch active slide midway through wipe
    setTimeout(() => {
      slides[currentIndex].classList.remove('active');
      currentIndex = nextIndex;
      slides[currentIndex].classList.add('active');

      // Update dots
      dots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));

      // Trigger counter animation if slide 8
      if (slides[currentIndex].classList.contains('slide-8')) {
        runCounters(slides[currentIndex]);
      }
    }, 280);

    setTimeout(() => {
      wipeCurtain.classList.remove('wipe-active');
    }, 660);
  }

  function nextSlide() {
    switchSlide(currentIndex + 1);
  }

  function startLoop() {
    stopLoop();
    timer = setInterval(nextSlide, SLIDE_DURATION);
  }

  function stopLoop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function togglePlay() {
    isPlaying = !isPlaying;
    if (isPlaying) {
      playBtn.textContent = '⏸ PAUSE';
      startLoop();
    } else {
      playBtn.textContent = '▶ PLAY';
      stopLoop();
    }
  }

  playBtn.addEventListener('click', togglePlay);

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      nextSlide();
      if (isPlaying) startLoop();
    } else if (e.key === 'ArrowLeft') {
      switchSlide(currentIndex - 1);
      if (isPlaying) startLoop();
    } else if (e.key === ' ') {
      e.preventDefault();
      togglePlay();
    }
  });

  // Start auto-playback
  startLoop();
})();
