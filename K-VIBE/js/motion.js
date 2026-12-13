// All motion lives here. If the libraries are missing or the visitor prefers reduced motion,
// nothing is hidden or pinned: the page stays fully readable without this file.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { gsap, ScrollTrigger, Lenis } = window;
  const enabled = !reduce && gsap && ScrollTrigger && Lenis;
  if (!enabled) return;

  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('motion');

  const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, anchors: { offset: -56 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  window.KVibeMotion = {
    // Content may have just changed height (e.g. a new itinerary): re-measure before scrolling.
    scrollTo: target => requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      lenis.resize();
      lenis.scrollTo(target, { offset: -52, duration: 1.4 });
    }),
  };

  // Frosted nav darkens its border once you leave the hero.
  ScrollTrigger.create({
    start: 60,
    onToggle: self => document.querySelector('.nav').classList.toggle('scrolled', self.isActive),
  });

  // Nav turns dark while it sits over a black section.
  function darkNav() {
    document.querySelectorAll('.statement, .pro').forEach(sec => ScrollTrigger.create({
      trigger: sec, start: 'top 52px', end: 'bottom 52px',
      onToggle: self => document.querySelector('.nav').classList.toggle('dark', self.isActive),
    }));
  }

  function intro() {
    gsap.from('#hero-title .wi', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.1 });
    gsap.from(['.eyebrow', '.hero-sub', '.hero-cta'], { y: 24, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.12, delay: 0.45 });
  }

  function build() {
    // Hero recedes as you scroll away, like a product shot settling back.
    gsap.to('.hero-inner', {
      scale: 0.88, opacity: 0, y: -60, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });
    gsap.to('.aurora', {
      yPercent: 30, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });

    // Statement words light up one by one with scroll progress.
    ScrollTrigger.create({
      trigger: '.statement', start: 'top 75%', end: 'bottom 55%', scrub: true,
      onUpdate: self => {
        const words = document.querySelectorAll('#statement .w');
        const lit = Math.round(self.progress * words.length);
        words.forEach((w, i) => w.classList.toggle('on', i < lit));
      },
    });

    // Cities: pin the section and slide the track sideways.
    const track = document.querySelector('#city-track');
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
    gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: {
        trigger: '.cities-section', start: 'top top', end: () => `+=${distance()}`,
        pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
      },
    });

    // Generic fade-up for section headings, planner and steps.
    gsap.utils.toArray('.section-title, .section-sub, .planner, .how-steps li, .pro-inner > *').forEach(el => {
      gsap.from(el, {
        y: 48, opacity: 0, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%' },
      });
    });

    // Pro glow breathes slowly.
    gsap.to('.pro-glow', { scale: 1.25, opacity: 0.9, duration: 4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }

  let built = false;
  document.addEventListener('kvibe:rendered', () => {
    if (!built) { built = true; build(); darkNav(); intro(); }
    ScrollTrigger.refresh();
  });

  document.addEventListener('kvibe:result', () => {
    const days = document.querySelectorAll('#result .day');
    if (!days.length) return;
    gsap.fromTo(days, { y: 60, opacity: 0, scale: 0.97 },
      { y: 0, opacity: 1, scale: 1, duration: 0.9, ease: 'power3.out', stagger: 0.12, clearProps: 'transform' });
    gsap.fromTo('#result .partner', { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.7, ease: 'power2.out', stagger: 0.06, delay: 0.3 });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  });
})();
