(() => {
  // Mobile navigation
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.nav');

  menuButton?.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
    navigation?.classList.toggle('open', isOpen);
  });

  navigation?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navigation.classList.remove('open');
      menuButton?.setAttribute('aria-expanded', 'false');
      menuButton?.setAttribute('aria-label', 'Abrir menú');
    });
  });

  // Footer year
  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Light and dark themes
  const themeButton = document.querySelector('.theme-toggle');
  const themeMeta = document.querySelector('#theme-color-meta');
  const storedTheme = (() => {
    try {
      return localStorage.getItem('portfolio-theme');
    } catch {
      return null;
    }
  })();
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;

  function setTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.dataset.theme = theme;
    themeButton?.setAttribute('aria-label', isDark ? 'Activar modo claro' : 'Activar modo oscuro');
    themeMeta?.setAttribute('content', isDark ? '#171a17' : '#f4f3ee');
  }

  setTheme(storedTheme || (prefersDark ? 'dark' : 'light'));
  themeButton?.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);

    try {
      localStorage.setItem('portfolio-theme', nextTheme);
    } catch {
      // Theme switching remains available when storage is disabled.
    }
  });

  // Wind particles
  const canvas = document.querySelector('.wind-canvas');
  const context = canvas?.getContext('2d', { alpha: true });

  if (!canvas || !context) return;

  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia?.('(pointer: fine)').matches;
  const particleCount = finePointer ? (reduceMotion ? 20 : 42) : (reduceMotion ? 12 : 24);
  const motionScale = reduceMotion ? 0.55 : 1;
  const particles = Array.from({ length: particleCount }, () => ({
    x: Math.random(),
    y: Math.random(),
    direction: Math.random() < 0.5 ? -1 : 1,
    length: 20 + Math.random() * 66,
    speed: 0.00012 + Math.random() * 0.00022,
    drift: 0.00004 + Math.random() * 0.00008,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.12 + Math.random() * 0.2
  }));

  let width = 0;
  let height = 0;
  let animationFrame = 0;
  let resizeTimer;

  function resizeCanvas() {
    const deviceScale = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * deviceScale);
    canvas.height = Math.round(height * deviceScale);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(deviceScale, 0, 0, deviceScale, 0, 0);
  }

  function drawParticles(time) {
    if (document.hidden) {
      animationFrame = 0;
      return;
    }

    context.clearRect(0, 0, width, height);
    const isDark = document.documentElement.dataset.theme === 'dark';
    const particleColor = isDark ? '225,234,216' : '91,111,78';

    particles.forEach((particle) => {
      particle.x += particle.speed * 16 * particle.direction * motionScale;
      particle.y += Math.sin(time * 0.00035 + particle.phase) * particle.drift * 3 * motionScale;

      if (particle.x > 1 || particle.x < 0) {
        particle.direction *= -1;
        particle.x = Math.min(1, Math.max(0, particle.x));
      }

      const x = particle.x * width;
      const y = particle.y * height;
      const length = particle.length * (width < 600 ? 0.72 : 1);
      const gradient = context.createLinearGradient(x - length, y, x + length, y);

      gradient.addColorStop(0, `rgba(${particleColor},0)`);
      gradient.addColorStop(0.5, `rgba(${particleColor},${particle.alpha})`);
      gradient.addColorStop(1, `rgba(${particleColor},0)`);

      context.beginPath();
      context.strokeStyle = gradient;
      context.lineWidth = particle.alpha > 0.26 ? 1.35 : 1;
      context.moveTo(x - length, y);
      context.quadraticCurveTo(x, y - 3, x + length, y + 1);
      context.stroke();
    });

    animationFrame = requestAnimationFrame(drawParticles);
  }

  function startAnimation() {
    if (!document.hidden && !animationFrame) {
      animationFrame = requestAnimationFrame(drawParticles);
    }
  }

  function stopAnimation() {
    if (animationFrame) cancelAnimationFrame(animationFrame);
    animationFrame = 0;
  }

  resizeCanvas();
  startAnimation();

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeCanvas, 120);
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAnimation();
    else startAnimation();
  });
})();
