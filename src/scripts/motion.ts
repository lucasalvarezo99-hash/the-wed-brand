/**
 * Animaciones del sitio (refs. adovasio.it y manayerbamate.com, con la estética de la marca).
 *
 * - Pantalla de carga: el isotipo se dibuja con el contador 00 → 100 y la lámina sube.
 * - Scroll suave (Lenis) y animaciones ligadas al scroll (GSAP + ScrollTrigger).
 * - Títulos y párrafos que suben línea por línea, fotos que se descubren y flotan,
 *   láminas de color con el borde curvo, franja de texto en movimiento, pasos del
 *   proceso en horizontal, isotipo que se dibuja en Concepto creativo, etc.
 *
 * Si la persona pidió «reducir movimiento» en su sistema, no se anima nada:
 * todo aparece directamente.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger, SplitText);

const html = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const headerH = () => parseFloat(getComputedStyle(html).getPropertyValue('--header-h')) || 78;

if (reduce) {
  $$('.reveal').forEach((el) => el.classList.add('is-visible'));
  html.classList.remove('is-loading');
} else {
  init();
}

async function init() {
  const lenis = smoothScroll();
  const intro = runLoader(lenis);
  // Las líneas de texto se calculan con la tipografía ya cargada.
  await Promise.race([document.fonts?.ready, wait(2500)]);
  await intro;

  home();
  headings();
  paragraphs();
  reveals();
  photos();
  colorSections();
  quote();
  conceptLogo();
  marquees(lenis);
  processSteps();
  serviceDetail();
  magneticButtons();

  ScrollTrigger.refresh();
  addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
  // Las preguntas frecuentes cambian el alto de la página al abrirse.
  $$('details').forEach((d) => d.addEventListener('toggle', () => ScrollTrigger.refresh()));
}

/* ---------------------------------------------------------------- scroll suave */
function smoothScroll() {
  const lenis = new Lenis({ lerp: 0.09, anchors: { offset: -(headerH() + 16) } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  // Menú abierto o pantalla de carga: la página no scrollea.
  const sync = () =>
    html.classList.contains('menu-open') || html.classList.contains('is-loading') ? lenis.stop() : lenis.start();
  new MutationObserver(sync).observe(html, { attributes: true, attributeFilter: ['class'] });
  sync();
  return lenis;
}

/* ---------------------------------------------------------------- pantalla de carga */
function runLoader(lenis: Lenis): Promise<void> {
  const el = document.querySelector<HTMLElement>('[data-loader]');
  if (!el || !html.classList.contains('is-loading')) return Promise.resolve();

  const wipes = $$<SVGPathElement>('.iso-wipe', el);
  const count = el.querySelector<HTMLElement>('[data-loader-count]')!;
  const bar = el.querySelector<HTMLElement>('[data-loader-bar]')!;
  const logo = el.querySelector<HTMLElement>('[data-loader-logo]')!;
  const curtain = el.querySelector<HTMLElement>('[data-loader-curtain]')!;
  const fades = $$('.loader__count, .loader__pct, .loader__word, .loader__bar', el);
  const loaded =
    document.readyState === 'complete' ? Promise.resolve() : new Promise<void>((r) => addEventListener('load', () => r(), { once: true }));

  return new Promise((resolve) => {
    const state = { p: 0 };
    const draw = () => {
      count.textContent = String(Math.round(state.p * 100)).padStart(2, '0');
      bar.style.transform = `scaleX(${state.p})`;
      wipes.forEach((w) => (w.style.strokeDashoffset = String(1 - state.p)));
    };
    draw();

    gsap
      .timeline()
      .from('.loader__word', { opacity: 0, y: 12, duration: 0.8, ease: 'power2.out' }, 0)
      .to(state, { p: 1, duration: 1.8, ease: 'power2.inOut', onUpdate: draw }, 0.15)
      .to(logo, { scale: 1.07, duration: 0.3, ease: 'power2.out' })
      .to(logo, { scale: 1, duration: 0.5, ease: 'power2.inOut' })
      .then(async () => {
        await Promise.race([loaded, wait(4000)]);
        try {
          sessionStorage.setItem('twb-loaded', '1');
        } catch {}
        try {
          if (!/twb-loaded/.test(window.name)) window.name += ' twb-loaded';
        } catch {}
        gsap
          .timeline({
            onComplete: () => {
              html.classList.remove('is-leaving');
              el.remove();
            },
          })
          .to(fades, { opacity: 0, duration: 0.4, ease: 'power1.out' }, 0)
          // sube la lámina bordó (el isotipo queda arriba y se vuelve crema)…
          .fromTo(curtain, { y: 0, yPercent: 101 }, { yPercent: 0, duration: 0.85, ease: 'power3.inOut' }, 0.1)
          .fromTo(
            curtain,
            { borderTopLeftRadius: '50% 26vh', borderTopRightRadius: '50% 26vh' },
            { borderTopLeftRadius: '50% 0vh', borderTopRightRadius: '50% 0vh', duration: 0.5, ease: 'power2.in' },
            0.45,
          )
          .to(logo, { color: '#f9f8f3', duration: 0.3, ease: 'none' }, 0.5)
          .to(logo, { yPercent: -40, scale: 0.85, duration: 1.2, ease: 'power3.inOut' }, 0.3)
          // …y todo se va hacia arriba, con el borde de abajo curvo
          .fromTo(
            el,
            { yPercent: 0, borderBottomLeftRadius: '50% 0vh', borderBottomRightRadius: '50% 0vh' },
            { yPercent: -100, borderBottomLeftRadius: '50% 20vh', borderBottomRightRadius: '50% 20vh', duration: 1, ease: 'power3.inOut' },
            0.95,
          )
          .call(
            () => {
              // La lámina sigue visible mientras sube; la página ya puede animarse.
              html.classList.add('is-leaving');
              html.classList.remove('is-loading');
              if (!location.hash) lenis.scrollTo(0, { immediate: true });
              resolve();
            },
            [],
            1.2,
          );
      });
  });
}

/* ---------------------------------------------------------------- inicio */
function home() {
  const hero = document.querySelector('.hero--home');
  if (!hero) return;
  const letters = $$('.wordmark__ch', hero);
  gsap.fromTo(
    letters,
    { yPercent: 105, rotate: 6, opacity: 0 },
    { yPercent: 0, rotate: 0, opacity: 1, duration: 1.3, ease: 'power4.out', stagger: 0.05 },
  );
  gsap.from($$('.reel__item', hero).slice(0, 12), {
    x: () => innerWidth * 0.4,
    opacity: 0,
    rotate: 4,
    duration: 1.6,
    ease: 'power4.out',
    stagger: 0.07,
    delay: 0.35,
  });
  // Las letras se separan un poco al mover el mouse (solo con mouse).
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const setters = letters.map((l) => gsap.quickTo(l, 'y', { duration: 0.8, ease: 'power3.out' }));
    hero.addEventListener('pointermove', (e) => {
      const ev = e as PointerEvent;
      letters.forEach((l, i) => {
        const r = l.getBoundingClientRect();
        const dx = (ev.clientX - (r.left + r.width / 2)) / innerWidth;
        setters[i](Math.max(0, 1 - Math.abs(dx) * 6) * -14);
      });
    });
    hero.addEventListener('pointerleave', () => setters.forEach((s) => s(0)));
  }
}

/* ---------------------------------------------------------------- títulos: suben línea por línea */
function headings() {
  $$('.head__title').forEach((title) => {
    title.classList.add('is-visible');
    const inners = $$(':scope > span', title).map((line) => {
      const inner = document.createElement('span');
      inner.className = 'line-inner';
      inner.append(...line.childNodes);
      line.classList.add('line-mask');
      line.append(inner);
      return inner;
    });
    gsap.from(inners, {
      yPercent: 120,
      rotate: 5,
      transformOrigin: '0% 100%',
      duration: 1.2,
      ease: 'power4.out',
      stagger: 0.1,
      scrollTrigger: { trigger: title, start: 'top 92%', once: true },
    });
  });
  // Títulos grandes de una sola pieza (contacto, servicio)
  $$('.contact__title, .svc-page__text > .head__title').forEach((t) => t.classList.add('is-visible'));
}

/* ---------------------------------------------------------------- párrafos: línea por línea */
function paragraphs() {
  const targets = $$(
    '.hero__manifesto, .contact__title, .note__text p.justify, .concept__text p, .meeting__text, .svc-page__summary, .contact__lead, .split-head > p',
  );
  targets.forEach((p) => {
    p.closest('.reveal')?.classList.add('is-visible');
    p.classList.add('is-visible');
    const inHero = !!p.closest('.hero--home');
    // En pantallas angostas, los párrafos justificados partidos en líneas quedan con huecos:
    // ahí suben como bloque.
    if (p.classList.contains('justify') && innerWidth < 700) {
      gsap.from(p, {
        y: 30,
        opacity: 0,
        duration: 1.1,
        ease: 'power3.out',
        delay: inHero ? 0.5 : 0,
        scrollTrigger: inHero ? undefined : { trigger: p, start: 'top 92%', once: true },
      });
      return;
    }
    SplitText.create(p, {
      type: 'words,lines',
      mask: 'lines',
      linesClass: 'split-line',
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, {
          yPercent: 110,
          duration: 1.1,
          ease: 'power3.out',
          stagger: 0.07,
          delay: inHero ? 0.5 : 0,
          scrollTrigger: inHero ? undefined : { trigger: p, start: 'top 92%', once: true },
        }),
    });
  });
}

/* ---------------------------------------------------------------- bloques que aparecen */
function reveals() {
  ScrollTrigger.batch('.reveal:not(.is-visible)', {
    start: 'top 92%',
    once: true,
    onEnter: (els) => els.forEach((el, i) => setTimeout(() => el.classList.add('is-visible'), i * 110)),
  });
}

/* ---------------------------------------------------------------- fotos: se descubren y flotan */
function photos() {
  const frames = $$('.svc__photo, .note__photo, .about__photo, .insp__img, .svc-page__photo');
  frames.forEach((frame) => {
    if (frame.classList.contains('reveal')) frame.classList.add('is-visible');
    const img = frame.querySelector('img');
    if (!img) return;
    const float = !frame.matches('.svc-page__photo, .svc__photo');
    gsap
      .timeline({ scrollTrigger: { trigger: frame, start: 'top 90%', once: true } })
      .fromTo(
        frame,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power4.inOut', clearProps: 'clipPath' },
      )
      .fromTo(
        img,
        { scale: 1.35 },
        { scale: float ? 1.12 : 1, duration: 1.8, ease: 'power3.out', clearProps: float ? '' : 'transform' },
        0,
      );
    if (float) {
      gsap.fromTo(
        img,
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      );
    }
  });

  // Inspiración: la columna del medio va a otra velocidad
  $$('.insp__item').forEach((item, i) => {
    if (i % 3 !== 1 || innerWidth < 1000) return;
    gsap.to(item.querySelector('figure'), {
      y: -90,
      ease: 'none',
      scrollTrigger: { trigger: '.insp', start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

/* ---------------------------------------------------------------- láminas de color con borde curvo */
function colorSections() {
  $$('main > section').forEach((sec, i) => {
    if (i === 0 || !sec.matches('.tone-vino, .tone-celeste, .tone-oliva, .tone-grafito')) return;
    gsap.fromTo(
      sec,
      { borderTopLeftRadius: '50% 12vw', borderTopRightRadius: '50% 12vw' },
      {
        borderTopLeftRadius: '50% 0vw',
        borderTopRightRadius: '50% 0vw',
        ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 30%', scrub: true },
      },
    );
  });
}

/* ---------------------------------------------------------------- «Esto es muy ellos.» */
function quote() {
  const q = document.querySelector<HTMLElement>('.quote');
  const text = q?.querySelector<HTMLElement>('blockquote p');
  if (!q || !text) return;
  q.classList.remove('reveal'); // GSAP maneja su movimiento
  const split = SplitText.create(text, { type: 'words' });
  gsap
    .timeline({ scrollTrigger: { trigger: q, start: 'top 85%', end: 'center 45%', scrub: 0.6 } })
    .fromTo(q, { rotate: -7, scale: 0.9 }, { rotate: 0, scale: 1, ease: 'none' }, 0)
    .fromTo(
      split.words,
      { opacity: 0.12, yPercent: 40 },
      { opacity: 1, yPercent: 0, stagger: 0.12, ease: 'none' },
      0,
    );
}

/* ---------------------------------------------------------------- isotipo que se dibuja con el scroll */
function conceptLogo() {
  $$('.concept__logo').forEach((box) => {
    box.classList.remove('reveal'); // GSAP maneja su movimiento
    const wipes = $$<SVGPathElement>('.iso-wipe', box);
    if (!wipes.length) return;
    gsap
      .timeline({ scrollTrigger: { trigger: box, start: 'top 85%', end: 'center 45%', scrub: 0.8 } })
      .fromTo(wipes, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none' }, 0)
      .fromTo(box, { rotate: -12, scale: 0.85 }, { rotate: 0, scale: 1, ease: 'none' }, 0);
  });
}

/* ---------------------------------------------------------------- franja en movimiento */
function marquees(lenis: Lenis) {
  $$('[data-marquee]').forEach((box) => {
    const track = box.querySelector<HTMLElement>('[data-marquee-track]');
    if (!track) return;
    let dir = Number(box.dataset.direction) || 1;
    let x = 0;
    gsap.ticker.add((_t, dt) => {
      const half = track.scrollWidth / 2;
      if (!half) return;
      const v = lenis.velocity;
      if (Math.abs(v) > 0.5) dir = Math.sign(v) * (Number(box.dataset.direction) || 1);
      x -= dir * (0.045 + Math.min(Math.abs(v), 40) * 0.012) * dt;
      x = ((x % half) - half) % half;
      track.style.transform = `translate3d(${x}px,0,0)`;
    });
  });
}

/* ---------------------------------------------------------------- proceso: pasos en horizontal */
function processSteps() {
  const section = document.querySelector<HTMLElement>('.process');
  const steps = section?.querySelector<HTMLElement>('.steps');
  if (!section || !steps) return;
  const cards = $$(':scope > li', steps);
  const mm = gsap.matchMedia();

  mm.add('(min-width: 1000px)', () => {
    section.classList.add('is-horizontal');
    cards.forEach((c) => c.classList.remove('reveal'));
    const last = cards[cards.length - 1];
    const distance = () => Math.max(0, last.offsetLeft + last.offsetWidth - steps.clientWidth);
    gsap
      .timeline({
        scrollTrigger: {
          trigger: steps,
          start: () => `center ${headerH() + (innerHeight - headerH()) / 2}px`,
          end: () => `+=${distance() + innerHeight * 0.4}`,
          pin: section.querySelector('.container'),
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      })
      .to(cards, { x: () => -distance(), ease: 'none', duration: 1 }, 0)
      // las tarjetas llegan inclinadas y se enderezan
      .fromTo(
        cards,
        { rotate: (i) => (i % 2 ? 6 : -5), y: (i) => (i % 2 ? 30 : -10) },
        { rotate: 0, y: 0, ease: 'none', duration: 0.45, stagger: 0.12 },
        0,
      );
    return () => section.classList.remove('is-horizontal');
  });

  mm.add('(max-width: 999px)', () => {
    cards.forEach((card, i) => card.style.setProperty('--tilt', i % 2 ? '3deg' : '-3deg'));
  });
}

/* ---------------------------------------------------------------- página de cada servicio */
function serviceDetail() {
  const value = document.querySelector<HTMLElement>('.svc-page__highlight-value');
  const m = value?.textContent?.trim().match(/^(\d+)(.*)$/);
  if (value && m) {
    const n = { v: 0 };
    gsap.to(n, {
      v: Number(m[1]),
      duration: 1.8,
      ease: 'power2.out',
      scrollTrigger: { trigger: value, start: 'top 90%', once: true },
      onUpdate: () => (value.textContent = `${Math.round(n.v)}${m[2]}`),
    });
  }
  $$('.svc-page__list').forEach((list) => {
    gsap.from($$('li', list), {
      opacity: 0,
      x: -24,
      duration: 0.8,
      ease: 'power3.out',
      stagger: 0.06,
      scrollTrigger: { trigger: list, start: 'top 88%', once: true },
    });
  });
}

/* ---------------------------------------------------------------- botones «magnéticos» */
function magneticButtons() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  $$('main .btn').forEach((btn) => {
    settle(btn);
    const toX = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3.out' });
    const toY = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3.out' });
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      toX((e.clientX - r.left - r.width / 2) * 0.3);
      toY((e.clientY - r.top - r.height / 2) * 0.4);
    });
    btn.addEventListener('pointerleave', () => {
      toX(0);
      toY(0);
    });
  });
}

/** Si el elemento aparece con la transición CSS de `.reveal`, se la saca cuando ya apareció,
 *  así no frena los movimientos que le da GSAP (p. ej. los botones «magnéticos»). */
function settle(el: HTMLElement) {
  if (!el.classList.contains('reveal')) return;
  const done = () => setTimeout(() => el.classList.remove('reveal', 'is-visible'), 1400);
  if (el.classList.contains('is-visible')) return done();
  const mo = new MutationObserver(() => {
    if (!el.classList.contains('is-visible')) return;
    mo.disconnect();
    done();
  });
  mo.observe(el, { attributes: true, attributeFilter: ['class'] });
}
