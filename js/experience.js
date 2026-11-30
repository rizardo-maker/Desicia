/* Page-level motion. Lenis is vendored at 1.3.29; it owns exactly one RAF.
   Everything remains visible and usable if this enhancement cannot load. */
import Lenis from '../assets/vendor/lenis/lenis.mjs';

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const nav = document.querySelector('.nav');
let lenis = null;
let frame = 0;
let lastScroll = window.scrollY;

function drawScroll(scroll) {
  nav?.classList.toggle('is-scrolled', scroll > 24);
}
function tick(time) {
  lenis?.raf(time);
  frame = requestAnimationFrame(tick);
}
function startScroll() {
  if (motion.matches || lenis) return;
  lenis = new Lenis({ lerp: 0.08, orientation: 'vertical', gestureOrientation: 'vertical',
    smoothWheel: true, autoRaf: false, anchors: false, allowNestedScroll: true });
  lenis.on('scroll', ({ scroll }) => drawScroll(scroll));
  if (nav?.classList.contains('is-open')) lenis.stop();
  frame = requestAnimationFrame(tick);
}
function stopScroll() {
  cancelAnimationFrame(frame);
  frame = 0;
  lenis?.destroy();
  lenis = null;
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
  if (open) lenis?.stop();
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

// Respect preference changes without reloading the page.
motion.addEventListener('change', () => {
  if (motion.matches) stopScroll();
  else startScroll();
});
addEventListener('pagehide', stopScroll);
addEventListener('pageshow', e => { if (e.persisted) startScroll(); });
