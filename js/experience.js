/* Page-level motion. Lenis is vendored at 1.3.29; it owns exactly one RAF.
   Everything remains visible and usable if this enhancement cannot load. */
import Lenis from '../assets/vendor/lenis/lenis.mjs';

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const nav = document.querySelector('.nav');
const hero = document.querySelector('.hero__window');
let lenis = null;
let frame = 0;
let lastScroll = window.scrollY;
let revealObserver;
const animations = new Set();
const revealed = new WeakSet();

function drawScroll(scroll, velocity = 0) {
  if (!nav) return;
  nav.classList.toggle('is-scrolled', scroll > 24);
  // Keep the nav available when its menu or keyboard focus is inside it.
  nav.classList.toggle('is-retreating', scroll > innerHeight && velocity > 1.5 && !nav.matches(':focus-within, .is-open, :hover'));
  if (hero && !motion.matches && innerWidth >= 1024) {
    const progress = Math.min(Math.max(scroll / innerHeight, 0), 1);
    hero.style.setProperty('--hero-progress', progress.toFixed(3));
  }
}
function tick(time) {
  lenis?.raf(time);
  frame = requestAnimationFrame(tick);
}
function startScroll() {
  if (motion.matches || lenis) return;
  lenis = new Lenis({ lerp: 0.08, orientation: 'vertical', gestureOrientation: 'vertical',
    smoothWheel: true, autoRaf: false, anchors: false, allowNestedScroll: true });
  lenis.on('scroll', ({ scroll, velocity }) => drawScroll(scroll, velocity));
  if (nav?.classList.contains('is-open')) lenis.stop();
  frame = requestAnimationFrame(tick);
}
function stopScroll() {
  cancelAnimationFrame(frame);
  frame = 0;
  lenis?.destroy();
  lenis = null;
  hero?.style.removeProperty('--hero-progress');
  nav?.classList.remove('is-retreating');
}
function nativeScroll() {
  const scroll = window.scrollY;
  if (!lenis) drawScroll(scroll, 0);
  lastScroll = scroll;
}
addEventListener('scroll', nativeScroll, { passive: true });
startScroll();
drawScroll(lastScroll);

// Existing drawer owns its own state; mirror that state to Lenis, without trapping its scrollable sheet.
let drawerOpen = nav?.classList.contains('is-open') || false;
if (nav) new MutationObserver(() => {
  const open = nav.classList.contains('is-open');
  if (open === drawerOpen) return;
  drawerOpen = open;
  if (open) { nav.classList.remove('is-retreating'); lenis?.stop(); }
  else lenis?.start();
}).observe(nav, { attributes: true, attributeFilter: ['class'] });

function scrollToTarget(target, immediate = false) {
  if (!target) return;
  const offset = target.id === 'top' ? 0 : -(nav?.offsetHeight || 0) - 12;
  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY + offset);
  if (lenis) lenis.scrollTo(top, { immediate });
  else window.scrollTo({ top, behavior: 'auto' });
}
window.decisiaScrollTo = target => {
  // The drawer closes in the same click; wait until its MutationObserver has unlocked Lenis.
  requestAnimationFrame(() => scrollToTarget(target));
};
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href]');
  if (!link || link.hasAttribute('data-open-tab') || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search || !url.hash) return;
  let target;
  try { target = document.getElementById(decodeURIComponent(url.hash.slice(1))); } catch { return; }
  if (!target) return;
  event.preventDefault();
  if (location.hash !== url.hash) history.pushState(null, '', url.hash);
  if (event.detail === 0) {
    const hadTabindex = target.hasAttribute('tabindex');
    if (!hadTabindex) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    if (!hadTabindex) target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
  }
  window.decisiaScrollTo(target);
});
// In-page history entries are created without navigation, so restore their anchor explicitly.
// Lenis otherwise retains the later animated target when Back/Forward fires.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
addEventListener('popstate', () => requestAnimationFrame(() => {
  let target = document.getElementById('top');
  if (location.hash) {
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))) || target; } catch {}
  }
  scrollToTarget(target, true);
}));

// One-shot section entrances animate semantic chunks, not interactive panels or their controls.
function setupReveals() {
  if (motion.matches || !('IntersectionObserver' in window)) return;
  revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    revealObserver.unobserve(entry.target);
    revealed.add(entry.target);
    const curtain = entry.target.classList.contains('closing__cta');
    const anim = entry.target.animate([
      { opacity: 0, transform: 'translateY(18px)', ...(curtain ? { clipPath: 'inset(0 0 18% 0)' } : {}) },
      { opacity: 1, transform: 'translateY(0)', ...(curtain ? { clipPath: 'inset(0)' } : {}) }
    ], { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)' });
    animations.add(anim);
    anim.finished.catch(() => {}).finally(() => animations.delete(anim));
  }), { threshold: 0.12 });
  document.querySelectorAll('#thesis .split__text, #services .section-head, #services .card, #demo .section-head, #industries .split__text, #method .section-head, #questions .section-head, #security .split__text, #book .split__text, .closing__cta').forEach(el => { if (!revealed.has(el)) revealObserver.observe(el); });
}
setupReveals();
motion.addEventListener('change', () => {
  revealObserver?.disconnect();
  animations.forEach(anim => anim.cancel());
  animations.clear();
  if (motion.matches) stopScroll();
  else { startScroll(); setupReveals(); }
});

// Pointer feedback is decorative, bounded and disabled for touch/reduced motion.
if (finePointer.matches) {
  document.querySelectorAll('#services .panel, #thesis .panel, #security .panel').forEach(panel => {
    panel.addEventListener('pointermove', e => {
      if (motion.matches) return;
      const rect = panel.getBoundingClientRect();
      panel.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      panel.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    }, { passive: true });
  });
  document.querySelectorAll('.hero__c .btn, .closing__cta .btn').forEach(button => {
    button.addEventListener('pointermove', e => {
      if (motion.matches) return;
      const r = button.getBoundingClientRect();
      button.style.setProperty('--mag-x', `${((e.clientX - r.left) / r.width - .5) * 5}px`);
      button.style.setProperty('--mag-y', `${((e.clientY - r.top) / r.height - .5) * 4}px`);
    }, { passive: true });
    button.addEventListener('pointerleave', () => { button.style.removeProperty('--mag-x'); button.style.removeProperty('--mag-y'); });
  });
}
addEventListener('pagehide', () => { stopScroll(); revealObserver?.disconnect(); });
addEventListener('pageshow', e => { if (e.persisted) { startScroll(); setupReveals(); } });
