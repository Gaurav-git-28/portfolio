// Scroll effects: reveal, counting numbers, reading progress, and pausing
// animations that are off screen. The page is complete without this file.
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  const progress = () => {
    const max = root.scrollHeight - innerHeight;
    document.querySelector('nav').style.setProperty('--read', max > 0 ? Math.min(1, scrollY / max) : 0);
  };
  addEventListener('scroll', progress, { passive: true });
  addEventListener('resize', progress);
  progress();

  // Only animate what is on screen.
  const pauser = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.classList.toggle('still', !e.isIntersecting);
  });
  document.querySelectorAll('.hero, .scene, footer').forEach((el) => pauser.observe(el));

  if (!calm) {
    const count = (el) => {
      const end = Number(el.dataset.count), t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, Math.max(0, (now - t0) / 1100));
        el.textContent = `${Math.round(end * (1 - (1 - p) ** 3))}+`;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const reveal = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach((e, i) => {
        const el = e.target;
        reveal.unobserve(el);
        el.classList.add('show');
        el.style.transitionDelay = `${i * 90}ms`;
        el.classList.remove('wait');
        el.addEventListener('transitionend', () => {
          el.classList.remove('show');
          el.style.transitionDelay = '';
        }, { once: true });
        el.querySelectorAll('[data-count]').forEach(count);
      });
    }, { rootMargin: '0px 0px -6% 0px' });

    document.querySelectorAll('article, .tiles > div, .path li, .wins li, .social a').forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) {
        el.classList.add('wait');
        reveal.observe(el);
      }
    });
  }
}
