const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
document.documentElement.classList.add('js');

// Mobile menu
const menu = $('.menu'), nav = $('#nav');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

// Skill filter
$$('[data-filter]').forEach(b => b.addEventListener('click', () => {
  $$('[data-filter]').forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('.skills li').forEach(li => li.hidden = b.dataset.filter !== 'all' && li.dataset.c !== b.dataset.filter);
  window.ScrollTrigger?.refresh();
}));

// Motion: skipped for reduced-motion users or if GSAP fails to load
if (window.gsap && window.ScrollTrigger && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.line > span', { yPercent: 110, duration: 1, delay: 1.2, stagger: .15, ease: 'power4.out' });
  gsap.from('.frame', { clipPath: 'inset(100% 0 0 0)', duration: 1.3, delay: 1.2, ease: 'power3.inOut' });
  gsap.to('.frame img', { yPercent: 8, scale: 1.16, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  $$('.reveal, h2').forEach(el => gsap.from(el, { y: 50, opacity: 0, duration: .8, scrollTrigger: { trigger: el, start: 'top 90%' } }));

  // Mouse-only effects
  if (matchMedia('(pointer: fine)').matches) {
    const c = $('.cursor'); c.style.display = 'block';
    const x = gsap.quickTo(c, 'x', { duration: .25 }), y = gsap.quickTo(c, 'y', { duration: .25 });
    addEventListener('pointermove', e => { x(e.clientX); y(e.clientY); });
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35 }); });
      el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0 }));
    });
    const p = $('.portrait');
    p.addEventListener('pointermove', e => { const r = p.getBoundingClientRect(); gsap.to(p, { rotationY: ((e.clientX - r.left) / r.width - .5) * 10, rotationX: (.5 - (e.clientY - r.top) / r.height) * 10 }); });
    p.addEventListener('pointerleave', () => gsap.to(p, { rotationX: 0, rotationY: 0 }));
  }
}

// Photo click: 3D spin, rings and sparks
const photo = $('button.frame');
let busy = false;
photo.addEventListener('click', () => {
  if (busy || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  busy = true;
  const burst = (cls, frames, options) => {
    const el = document.createElement('span');
    el.className = cls; el.setAttribute('aria-hidden', 'true');
    photo.parentElement.append(el);
    el.animate(frames, { fill: 'both', easing: 'ease-out', ...options }).onfinish = () => el.remove();
  };
  [0, 180, 360].forEach(delay => burst('ring', [{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(2.2)', opacity: 0 }], { duration: 900, delay }));
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2, r = 180 + (i % 3) * 45;
    burst('spark', [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(0)`, opacity: 0 }], { duration: 1100 });
  }
  photo.animate([
    { transform: 'perspective(900px) rotateY(0) scale(1)' },
    { transform: 'perspective(900px) rotateY(180deg) scale(1.08)', filter: 'brightness(1.3)', boxShadow: '0 0 70px #ffb224' },
    { transform: 'perspective(900px) rotateY(360deg) scale(1)' }
  ], { duration: 1200, easing: 'cubic-bezier(.6,0,.2,1)' }).onfinish = () => busy = false;
});

// Scroll progress bar
addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('.progress').style.transform = `scaleX(${max ? scrollY / max : 0})`;
}, { passive: true });
