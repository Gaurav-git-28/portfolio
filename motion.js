// scroll animations

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav = document.querySelector('nav');

// coloured line under the menu
function updateProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
  nav.style.setProperty('--read', progress);
}

window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();

// pause animations that are off screen
const pauseObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    entry.target.classList.toggle('still', !entry.isIntersecting);
  });
});

document.querySelectorAll('.hero, .scene, footer').forEach((el) => {
  pauseObserver.observe(el);
});

function countUp(el) {
  const end = Number(el.dataset.count);
  const duration = 1100;
  const startTime = performance.now();

  function step(now) {
    const progress = Math.min(1, Math.max(0, (now - startTime) / duration));
    const eased = 1 - (1 - progress) ** 3;
    el.textContent = Math.round(end * eased) + '+';
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

function showCard(el, delay) {
  el.classList.add('show');
  el.style.transitionDelay = delay + 'ms';
  el.classList.remove('wait');

  el.addEventListener(
    'transitionend',
    () => {
      el.classList.remove('show');
      el.style.transitionDelay = '';
    },
    { once: true }
  );

  el.querySelectorAll('[data-count]').forEach(countUp);
}

if (!reduceMotion) {
  const cardObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting);
      visible.forEach((entry, i) => {
        cardObserver.unobserve(entry.target);
        showCard(entry.target, i * 90);
      });
    },
    { rootMargin: '0px 0px -6% 0px' }
  );

  const cards = document.querySelectorAll('article, .tiles > div, .path li, .wins li, .social a');
  cards.forEach((el) => {
    // skip the ones already on screen
    if (el.getBoundingClientRect().top > window.innerHeight) {
      el.classList.add('wait');
      cardObserver.observe(el);
    }
  });
}
