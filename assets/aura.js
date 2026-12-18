/* ============ Academia Aura · comportamiento compartido ============ */
document.documentElement.classList.add('js');
window.addEventListener('load', () => document.documentElement.classList.add('loaded'));
// Por si "load" tarda (fotos lentas), igual arrancamos la entrada
setTimeout(() => document.documentElement.classList.add('loaded'), 1200);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Logo: el destello, se copia en cada .mark-box ---------- */
const LOGO = `
<svg class="mark" viewBox="0 0 100 100" aria-hidden="true">
  <path class="spark-main" fill="currentColor" d="M44 6 C47 33 56 42 84 45 C56 48 47 57 44 84 C41 57 32 48 4 45 C32 42 41 33 44 6Z"/>
  <path class="spark-mini" fill="currentColor" opacity=".75" d="M83 60 C84 70 87 73 97 74 C87 75 84 78 83 88 C82 78 79 75 69 74 C79 73 82 70 83 60Z"/>
</svg>`;
document.querySelectorAll('.mark-box').forEach(el => { el.innerHTML = LOGO; });

/* ---------- Letras del nombre, de a una ---------- */
document.querySelectorAll('[data-split]').forEach(el => {
  const txt = el.textContent.trim();
  el.setAttribute('aria-label', txt);
  el.innerHTML = [...txt].map((c, i) =>
    `<span class="ch" aria-hidden="true" style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  // Cuando termina la entrada, la letra queda libre para moverse con el scroll
  el.querySelectorAll('.ch').forEach(ch => ch.addEventListener('animationend', () => ch.classList.add('done')));
});

/* ---------- Header y menú ---------- */
const header = document.querySelector('.site-header');
const menuBtn = document.querySelector('.menu-btn');
const links = document.querySelector('.nav-links');
const solidAt = document.body.dataset.solidAt ? Number(document.body.dataset.solidAt) : 20;
const onHeader = () => header && header.classList.toggle('solid', window.scrollY > solidAt);
onHeader();
window.addEventListener('scroll', onHeader, { passive: true });
if (menuBtn) {
  menuBtn.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false);
  }));
}

/* ---------- Hero: el nombre se desarma y la foto en arco toma protagonismo ---------- */
const hero = document.querySelector('.hero');
if (hero && !reduceMotion) {
  const chars = hero.querySelectorAll('.wordmark .ch');
  const spark = hero.querySelector('.wm-spark');
  const fades = hero.querySelectorAll('.hero-sub, .hero-tag, .hero-actions, .hero-note, .scroll-hint');
  const wrap = hero.querySelector('.arch-wrap');
  const archImg = hero.querySelector('.arch img');
  const arch = hero.querySelector('.arch');
  const capDesk = hero.querySelector('.cap-desk');
  const capMob = hero.querySelector('.cap-mob');
  const desk = window.matchMedia('(min-width: 900px)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  let ticking = false;

  const render = () => {
    ticking = false;
    const r = hero.getBoundingClientRect();
    const p = clamp(-r.top / (hero.offsetHeight - window.innerHeight));
    const a = ease(clamp(p / .5));                 // desarme del nombre
    const mid = (chars.length - 1) / 2;
    const spread = desk.matches ? 9 : 16;          // en vw

    chars.forEach((ch, i) => {
      if (p === 0) { ch.style.transform = ''; ch.style.opacity = ''; return; }
      const d = i - mid;
      ch.style.transform = `translate(${d * a * spread}vw, ${-a * (12 + Math.abs(d) * 6)}vh) rotate(${d * a * 18}deg)`;
      ch.style.opacity = 1 - clamp(p / .4);
    });
    spark.style.transform = `translate(${a * 10}vw, ${-a * 30}vh) rotate(${a * 180}deg) scale(${1 + a})`;
    spark.style.opacity = 1 - clamp(p / .45);
    fades.forEach(f => { f.style.opacity = 1 - clamp(p / .2); f.style.transform = `translateY(${-a * 30}px)`; });

    const b = ease(clamp((p - .1) / .7));          // el arco crece / sube
    archImg.style.transform = `scale(${1.12 - b * .12})`;
    const c = clamp((p - .5) / .3);                // aparece la frase
    if (desk.matches) {
      const room = (window.innerHeight - 110) / arch.offsetHeight;
      const grow = Math.min(1.14, Math.max(1, room));
      wrap.style.transform = `translateX(${-b * 3}vw) scale(${1 + (grow - 1) * b})`;
      capDesk.style.opacity = c;
      capDesk.style.transform = `translateY(${(1 - c) * 24}px)`;
    } else {
      const start = window.innerHeight * .56;
      wrap.style.transform = `translateY(${(1 - b) * start}px)`;
      capMob.style.opacity = c;
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(render); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  render();
}

/* ---------- Aparecer al entrar en pantalla ---------- */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: .18, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal, .peek, .bubble').forEach(el => io.observe(el));

/* ---------- Botones de WhatsApp en modo demo ---------- */
const dlg = document.querySelector('dialog.wa-demo');
if (dlg) {
  const msgBox = dlg.querySelector('.wa-msg');
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-wa]');
    if (!t) return;
    e.preventDefault();
    msgBox.textContent = t.dataset.wa ||
      '¡Hola! Vi la web de Academia Aura y me gustaría recibir información sobre las capacitaciones.';
    dlg.showModal();
  });
  dlg.addEventListener('click', e => {
    if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
  });
}

/* ---------- Filtros de capacitaciones ---------- */
const filters = document.querySelector('.filters');
if (filters) {
  const cards = document.querySelectorAll('.course[data-kind]');
  const apply = kind => {
    filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === kind));
    let n = 0;
    cards.forEach(c => {
      const show = kind === 'todo' || c.dataset.kind === kind;
      c.hidden = !show;
      if (show) {
        c.classList.remove('in');
        c.style.setProperty('--d', n++ % 6);
        requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('in')));
      }
    });
  };
  filters.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) { apply(b.dataset.filter); history.replaceState(null, '', b.dataset.filter === 'todo' ? location.pathname : '#' + b.dataset.filter); }
  });
  const fromHash = location.hash.slice(1);
  if (['curso', 'masterclass', 'carrera'].includes(fromHash)) apply(fromHash);
}
