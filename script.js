(() => {
  const VIDEO_ID = 'O-Av6mKnYBY';

  // ---- Elements ----
  const introOverlay = document.getElementById('intro-overlay');
  const btnEnter = document.getElementById('btn-enter');
  const btnSilent = document.getElementById('btn-silent');
  const musicPill = document.getElementById('music-pill');
  const btnMusicToggle = document.getElementById('btn-music-toggle');
  const btnMusicMute = document.getElementById('btn-music-mute');
  const musicStatus = document.getElementById('music-status');
  const scrollProgress = document.getElementById('scroll-progress');
  const btnSprayMode = document.getElementById('btn-spray-mode');
  const btnSpark = document.getElementById('btn-spark');
  const toastEl = document.getElementById('toast');

  // Lightbox elements
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  // ---- Toast Helper ----
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  // ---- YouTube Background Music ----
  let ytPlayer = null;
  let ytReady = false;
  let wantPlayOnReady = false;
  let isPlaying = false;
  let isMuted = false;

  function loadYouTubeAPI() {
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  }

  window.onYouTubeIframeAPIReady = function () {
    ytPlayer = new YT.Player('yt-player', {
      height: '200',
      width: '200',
      videoId: VIDEO_ID,
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        loop: 1,
        playlist: VIDEO_ID,
        modestbranding: 1,
        playsinline: 1,
        rel: 0
      },
      events: {
        onReady: () => {
          ytReady = true;
          ytPlayer.setVolume(65);
          if (wantPlayOnReady) {
            playMusic();
          }
        },
        onStateChange: (event) => {
          if (event.data === YT.PlayerState.PLAYING) {
            isPlaying = true;
            musicPill.classList.add('playing');
            musicStatus.textContent = 'Playing soundtrack';
          } else if (
            event.data === YT.PlayerState.PAUSED ||
            event.data === YT.PlayerState.ENDED
          ) {
            isPlaying = false;
            musicPill.classList.remove('playing');
            musicStatus.textContent = 'Paused';
          }
        },
        onError: () => {
          isPlaying = false;
          musicPill.classList.remove('playing');
          musicStatus.textContent = 'Open on YT Music ↗';
        }
      }
    });
  };

  function playMusic() {
    if (ytReady && ytPlayer && typeof ytPlayer.playVideo === 'function') {
      try {
        ytPlayer.unMute();
        isMuted = false;
        btnMusicMute.textContent = '🔊';
        ytPlayer.playVideo();
        musicStatus.textContent = 'Playing soundtrack';
      } catch (e) {
        musicStatus.textContent = 'Tap play for music';
      }
    } else {
      wantPlayOnReady = true;
      musicStatus.textContent = 'Loading music...';
    }
  }

  function pauseMusic() {
    wantPlayOnReady = false;
    if (ytReady && ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
      ytPlayer.pauseVideo();
    }
    isPlaying = false;
    musicPill.classList.remove('playing');
    musicStatus.textContent = 'Paused';
  }

  loadYouTubeAPI();

  // Intro Gate Actions
  function closeIntro(withMusic) {
    introOverlay.classList.add('hidden');
    if (withMusic) {
      playMusic();
    }
    // Trigger initial burst of golden embers
    spawnBurst(window.innerWidth / 2, window.innerHeight / 2, 26);
  }

  btnEnter.addEventListener('click', () => closeIntro(true));
  btnSilent.addEventListener('click', () => closeIntro(false));

  btnMusicToggle.addEventListener('click', () => {
    if (isPlaying) {
      pauseMusic();
    } else {
      playMusic();
    }
  });

  btnMusicMute.addEventListener('click', () => {
    if (!ytReady || !ytPlayer) return;
    if (isMuted) {
      ytPlayer.unMute();
      isMuted = false;
      btnMusicMute.textContent = '🔊';
    } else {
      ytPlayer.mute();
      isMuted = true;
      btnMusicMute.textContent = '🔇';
    }
  });

  // ---- Scroll Progress & Active Chapter Nav ----
  const sections = document.querySelectorAll('section[id]');
  const navDots = document.querySelectorAll('.nav-dot');

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    scrollProgress.style.width = `${pct}%`;

    let currentId = 'hero';
    sections.forEach((sec) => {
      const top = sec.offsetTop - window.innerHeight * 0.35;
      if (scrollTop >= top) {
        currentId = sec.id;
      }
    });

    navDots.forEach((dot) => {
      dot.classList.toggle('active', dot.dataset.section === currentId);
    });
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // ---- Scroll Reveal Observer ----
  const reveals = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );

  reveals.forEach((el) => revealObserver.observe(el));

  // ---- 3D Subtle Tilt on Polaroids (pointer devices with hover only) ----
  if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) scale(1.03)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // ---- Lightbox ----
  document.querySelectorAll('[data-lightbox]').forEach((item) => {
    item.addEventListener('click', () => {
      lightboxImg.src = item.dataset.lightbox;
      lightboxImg.alt = item.dataset.caption || 'Memory photo';
      lightboxCaption.textContent = item.dataset.caption || '';
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  // ---- Ambient Particle & Celebration Canvas ----
  const ambCanvas = document.getElementById('ambient-canvas');
  const ambCtx = ambCanvas.getContext('2d');
  let particles = [];
  let burstParticles = [];
  const palette = ['#f4b961', '#e86f51', '#f29cb8', '#5ce1e6', '#f7efe2'];

  let lastWidth = 0;
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;

  function resizeCanvases(force = false) {
    const newW = window.innerWidth;
    const newH = window.innerHeight;
    // Ignore iOS Safari URL-bar height-only jiggle while scrolling so spray art stays intact
    if (!force && newW === lastWidth && Math.abs(newH - viewH) < 140) return;
    lastWidth = newW;
    viewW = newW;
    viewH = newH;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ambCanvas.width = Math.floor(viewW * dpr);
    ambCanvas.height = Math.floor(viewH * dpr);
    ambCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    sprayCanvas.width = Math.floor(viewW * dpr);
    sprayCanvas.height = Math.floor(viewH * dpr);
    sprayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initParticles() {
    const count = Math.min(55, Math.max(24, Math.floor(viewW / 18)));
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * viewW,
        y: Math.random() * viewH,
        r: Math.random() * 2.2 + 0.8,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -Math.random() * 0.35 - 0.08,
        alpha: Math.random() * 0.55 + 0.2,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  function spawnBurst(x, y, count = 34) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const speed = Math.random() * 4.5 + 1.8;
      burstParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        r: Math.random() * 3.5 + 1.5,
        life: 1,
        decay: Math.random() * 0.015 + 0.012,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  function animateAmbient() {
    ambCtx.clearRect(0, 0, viewW, viewH);

    // Floating embers
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) {
        p.y = viewH + 10;
        p.x = Math.random() * viewW;
      }
      if (p.x < -10) p.x = viewW + 10;
      if (p.x > viewW + 10) p.x = -10;

      ambCtx.beginPath();
      ambCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ambCtx.fillStyle = p.color;
      ambCtx.globalAlpha = p.alpha;
      ambCtx.fill();
    }

    // Burst sparks
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const b = burstParticles[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.05; // soft gravity
      b.life -= b.decay;
      if (b.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }
      ambCtx.beginPath();
      ambCtx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
      ambCtx.fillStyle = b.color;
      ambCtx.globalAlpha = b.life;
      ambCtx.fill();
    }

    ambCtx.globalAlpha = 1;
    requestAnimationFrame(animateAmbient);
  }

  // ---- Interactive Graffiti Spray Wall ----
  const sprayCanvas = document.getElementById('spray-canvas');
  const sprayCtx = sprayCanvas.getContext('2d');
  let sprayMode = false;
  let isSpraying = false;
  let sprayColorIdx = 0;

  resizeCanvases(true);
  initParticles();
  animateAmbient();

  window.addEventListener('resize', () => {
    const prevW = lastWidth;
    resizeCanvases(false);
    if (lastWidth !== prevW) initParticles();
  });

  btnSprayMode.addEventListener('click', () => {
    sprayMode = !sprayMode;
    document.body.classList.toggle('spray-active', sprayMode);
    btnSprayMode.classList.toggle('active', sprayMode);
    if (sprayMode) {
      showToast('Spray Wall ON — drag anywhere to paint graffiti! Click again to scroll.');
    } else {
      showToast('Spray Wall OFF');
    }
  });

  function sprayAt(x, y) {
    const color = palette[sprayColorIdx % 4];
    for (let i = 0; i < 24; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 22;
      const px = x + Math.cos(angle) * radius;
      const py = y + Math.sin(angle) * radius;
      sprayCtx.fillStyle = color;
      sprayCtx.globalAlpha = Math.random() * 0.25 + 0.05;
      sprayCtx.beginPath();
      sprayCtx.arc(px, py, Math.random() * 2.2 + 0.6, 0, Math.PI * 2);
      sprayCtx.fill();
    }
    sprayCtx.globalAlpha = 1;
  }

  sprayCanvas.addEventListener('pointerdown', (e) => {
    if (!sprayMode) return;
    isSpraying = true;
    sprayColorIdx = (sprayColorIdx + 1) % 4;
    sprayAt(e.clientX, e.clientY);
  });

  sprayCanvas.addEventListener('pointermove', (e) => {
    if (!sprayMode || !isSpraying) return;
    sprayAt(e.clientX, e.clientY);
  });

  window.addEventListener('pointerup', () => {
    isSpraying = false;
  });

  // Finale "Send a Spark of Gold" button
  btnSpark.addEventListener('click', (e) => {
    const rect = btnSpark.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    spawnBurst(cx, cy, 48);
    setTimeout(() => spawnBurst(window.innerWidth * 0.28, window.innerHeight * 0.45, 28), 160);
    setTimeout(() => spawnBurst(window.innerWidth * 0.72, window.innerHeight * 0.45, 28), 300);
    showToast('✦ Always grateful. Always love you. ✦');
  });
})();
