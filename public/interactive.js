(() => {
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stage = document.querySelector('[data-world-stage]');
  const heroVisual = document.querySelector('[data-hero-motion]');
  const processSteps = document.querySelector('[data-process-motion]');
  const loadScene = document.querySelector('[data-load-motion]');
  const chapters = [...document.querySelectorAll('[data-scene]')];
  const sceneLinks = [...document.querySelectorAll('[data-scene-link]')];
  const clampProgress = (value) => Math.min(1, Math.max(0, value));

  const signal = document.querySelector('.hero-signal');
  const orb = document.querySelector('.hero-orb');
  const imageWord = document.querySelector('.hero-word-image');
  const focusWord = document.querySelector('.hero-word-focus');

  function animateHeroWords() {
    const origin = orb.getBoundingClientRect();
    const source = signal.getBoundingClientRect();
    const image = imageWord.getBoundingClientRect();
    const focus = focusWord.getBoundingClientRect();
    const radius = origin.width / 2;
    const imageY = image.bottom + radius;
    const focusY = focus.bottom + radius;
    const duration = 2200;
    const orbFrame = (x, y, depth, scale, offset, easing = 'ease-in-out', opacity = 1) => ({
      transform: `translate(${x - origin.left - radius}px, ${y - origin.top - radius}px)
        perspective(240px) translateZ(${depth}px) scale(${scale})`,
      opacity,
      offset,
      easing,
    });
    const tiltWord = (word, tilt, start) => word.animate([
      { transform: 'perspective(420px) rotateX(0deg) rotateY(0deg)' },
      { transform: `perspective(420px) translateZ(5px) rotateX(5deg) rotateY(${tilt}deg)`, offset: .45 },
      { transform: 'perspective(420px) rotateX(0deg) rotateY(0deg)' },
    ], { duration: 560, delay: duration * start, easing: 'ease-in-out' });
    const animations = [
      signal.animate([{ opacity: 0 }, { opacity: 0, offset: .77 }, { opacity: 1 }], duration),
      orb.animate([
        orbFrame(source.left + radius, source.top + radius, 0, 1, 0),
        orbFrame(source.left + radius, source.top + radius, 0, 1, .10, 'ease-in'),
        orbFrame(image.left - 6, imageY - 8, 18, 1.1, .27, 'ease-out'),
        orbFrame(image.left + image.width * .56, imageY, 6, 1.06, .44),
        orbFrame(image.left + image.width * .56, imageY, 6, 1.06, .48, 'ease-in'),
        orbFrame(focus.left + focus.width * .25, focusY + 5, 14, 1.1, .66, 'ease-out'),
        orbFrame(focus.right - radius, focusY, 0, 1, .83, 'ease-out'),
        orbFrame(focus.right - radius, focusY, 0, .8, 1, 'linear', 0),
      ], duration),
      tiltWord(imageWord, -4, .32),
      tiltWord(focusWord, 4, .67),
      focusWord.animate([
        { textDecorationColor: 'transparent' },
        { textDecorationColor: 'transparent', offset: .68, easing: 'ease-in-out' },
        { textDecorationColor: 'var(--coral)', offset: .88 },
        { textDecorationColor: 'var(--coral)' },
      ], duration),
    ];
    const stopMotion = () => animations.forEach(animation => animation.cancel());
    motionPreference.addEventListener('change', stopMotion);
    window.addEventListener('resize', stopMotion);
    Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      motionPreference.removeEventListener('change', stopMotion);
      window.removeEventListener('resize', stopMotion);
    });
  }

  if (signal && orb && imageWord && focusWord && !motionPreference.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      document.fonts.ready.then(() => {
        const { top, bottom } = focusWord.getBoundingClientRect();
        if (!motionPreference.matches && top < window.innerHeight && bottom > 0) animateHeroWords();
      });
    }, { threshold: .25 });
    observer.observe(focusWord);
  }

  const setScene = (index) => {
    chapters.forEach((chapter) => chapter.classList.toggle('is-active', chapter.dataset.scene === String(index)));
    sceneLinks.forEach((link) => {
      const active = link.dataset.sceneLink === String(index);
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'step'); else link.removeAttribute('aria-current');
    });
    if (stage) stage.dataset.activeScene = index;
  };

  if (chapters.length) {
    let ticking = false;
    const updateStory = () => {
      const viewport = Math.max(window.innerHeight, 1);
      const chapterOffset = parseFloat(getComputedStyle(chapters[0]).scrollMarginTop) || 0;
      const readingLine = Math.max(chapterOffset + 8, Math.min(viewport * .2, 65));
      const chapterTops = chapters.map(chapter => chapter.getBoundingClientRect().top);
      const activeIndex = Math.max(0, chapterTops.findLastIndex(top => top <= readingLine));
      const current = chapters[activeIndex];
      const animate = !motionPreference.matches;
      const heroBounds = animate ? heroVisual?.getBoundingClientRect() : null;
      const processBounds = animate ? processSteps?.getBoundingClientRect() : null;
      const loadBounds = animate ? loadScene?.getBoundingClientRect() : null;

      if (current.dataset.scene !== stage?.dataset.activeScene) {
        setScene(current.dataset.scene);
      }
      if (stage && animate) {
        const startLine = Math.max(readingLine + 1, viewport * .76);
        const distance = Math.max(1, startLine - readingLine + chapterTops.at(-1) - chapterTops[0]);
        const progress = clampProgress((startLine - chapterTops[0]) / distance);
        stage.style.setProperty('--progress', progress.toFixed(3));
      }
      if (heroBounds) {
        const progress = clampProgress((viewport * .72 - heroBounds.top) / (viewport * .72 + heroBounds.height));
        heroVisual.style.setProperty('--hero-travel', progress.toFixed(3));
      }
      if (processBounds) {
        const progress = clampProgress((viewport * .84 - processBounds.top) / (processBounds.height * .65 + viewport * .28));
        processSteps.style.setProperty('--process-progress', progress.toFixed(3));
      }
      if (loadBounds) {
        const progress = clampProgress((viewport * .90 - loadBounds.top) / (viewport * .48 + loadBounds.height * .3));
        loadScene.style.setProperty('--load-progress', progress.toFixed(3));
      }
      ticking = false;
    };
    const scheduleUpdate = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateStory);
    };
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('load', scheduleUpdate, { once: true });
    motionPreference.addEventListener('change', scheduleUpdate);
    scheduleUpdate();
  }

  const tabs = [...document.querySelectorAll('[data-demo-tab]')];
  const panels = [...document.querySelectorAll('[data-demo-panel]')];
  const selectTab = (tab) => {
    const target = tab.dataset.demoTab;
    tabs.forEach((item) => {
      item.setAttribute('aria-selected', String(item === tab));
      item.tabIndex = item === tab ? 0 : -1;
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.demoPanel !== target;
      panel.classList.toggle('is-visible', !panel.hidden);
    });
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (event) => {
      const destinations = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!Object.hasOwn(destinations, event.key)) return;
      event.preventDefault();
      const next = tabs[destinations[event.key]];
      selectTab(next);
      next.focus();
    });
  });
})();
