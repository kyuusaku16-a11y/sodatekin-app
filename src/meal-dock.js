const compact = matchMedia('(max-width: 760px)');
const root = document.documentElement;
const viewport = window.visualViewport;
let dock = null;
let observedNav = null;
let lastSlot;

const sizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => {
  if (observedNav) root.style.setProperty('--mobile-nav-height', observedNav.offsetHeight + 'px');
});

function observeDock(next, nav) {
  if (next === dock && nav === observedNav) return;
  sizeObserver?.disconnect();
  dock = next;
  observedNav = nav;
  root.classList.toggle('has-meal-dock', Boolean(dock));
  if (observedNav) sizeObserver?.observe(observedNav);
  else root.style.removeProperty('--mobile-nav-height');
  if (!dock) {
    root.style.removeProperty('--meal-keyboard-inset');
    root.classList.remove('meal-dock-typing');
  }
}

export function mountMealDock() {
  const sidebar = document.querySelector('.sidebar');
  const group = document.querySelector('.meal-slots');
  const entry = document.querySelector('.view-food .meal-entry');
  const heading = document.querySelector('.view-food h1');
  const selected = group?.querySelector('[aria-pressed="true"]');
  const active = document.activeElement;
  const attach = compact.matches && Boolean(entry && selected);
  if (attach) {
    if (group.parentElement !== sidebar) sidebar.insertBefore(group, sidebar.querySelector('.navigation'));
    heading.dataset.pageTitle ||= heading.textContent;
    heading.textContent = selected.querySelector('strong').textContent + 'を記録';
  } else if (entry && group.parentElement === sidebar) {
    entry.prepend(group);
    heading.textContent = heading.dataset.pageTitle;
  }
  if (group?.contains(active) && active !== document.activeElement) active.focus({preventScroll: true});
  observeDock(attach ? sidebar : null, compact.matches ? sidebar : null);
  if (attach && lastSlot && lastSlot !== selected.dataset.id) {
    const previous = group.querySelector(`[data-id="${lastSlot}"]`);
    if (previous) {
      const offset = previous.offsetLeft - selected.offsetLeft;
      selected.style.setProperty('--meal-underline-from', offset + 'px');
      selected.classList.add('changed-meal');
    }
    if (window.scrollY > 0) window.scrollTo(0, 0);
  }
  lastSlot = attach ? selected.dataset.id : null;
  updateKeyboard();
}

// A hardware keyboard or a focused field alone leaves the navigation available.
const editor = 'textarea, [contenteditable="true"], input:is(:not([type]),[type=text],[type=search],[type=number],[type=tel],[type=email],[type=url],[type=password])';
let lastWidth = window.innerWidth;
let restingHeight = viewport?.height ?? window.innerHeight;
function updateKeyboard() {
  if (!dock) return;
  const height = viewport?.height ?? window.innerHeight;
  const editing = document.activeElement?.matches(editor) && document.activeElement.closest('.view-food');
  const zoomed = viewport && Math.abs(viewport.scale - 1) > 0.02;
  const covered = Math.max(restingHeight, window.innerHeight) - height;
  const typing = !zoomed && lastWidth === window.innerWidth && covered > 110 &&
    (editing || (root.classList.contains('meal-dock-typing') && !document.querySelector('dialog[open]')));
  root.classList.toggle('meal-dock-typing', Boolean(typing));
  if (typing) {
    const inset = Math.max(0, window.innerHeight - height - (viewport?.offsetTop || 0));
    root.style.setProperty('--meal-keyboard-inset', inset + 'px');
  } else {
    root.style.removeProperty('--meal-keyboard-inset');
    if (!zoomed && (!editing || lastWidth !== window.innerWidth)) {
      restingHeight = height;
      lastWidth = window.innerWidth;
    }
  }
}
viewport?.addEventListener('resize', updateKeyboard);
viewport?.addEventListener('scroll', updateKeyboard);
window.addEventListener('resize', updateKeyboard);
document.addEventListener('focusin', updateKeyboard);
document.addEventListener('focusout', () => requestAnimationFrame(updateKeyboard));

// Only capture a horizontal slide across the three record actions. Taps stay native.
export function mountRecordSlide() {
  const nav = document.querySelector('.sidebar .navigation');
  if (!nav || !compact.matches) return;
  const actions = Array.from(nav.querySelectorAll('.nav-item')).slice(0, 3);
  const title = document.querySelector('.photo-welcome strong');
  const prompt = title?.textContent;
  let start, choice;
  function reset() {
    choice?.classList.remove('sliding');
    choice = start = null;
    if (title) title.textContent = prompt;
  }
  nav.onpointerdown = e => {
    if (!e.isPrimary || e.button || !actions.includes(e.target.closest('button'))) return;
    start = { x:e.clientX, y:e.clientY, id:e.pointerId };
  };
  nav.onpointermove = e => {
    if (start?.id !== e.pointerId || Math.abs(e.clientX - start.x) < 8 && !choice) return;
    const item = document.elementFromPoint(e.clientX,e.clientY)?.closest('button');
    if (!actions.includes(item) || Math.abs(e.clientY - start.y) > 52) { reset(); return; }
    choice?.classList.remove('sliding');
    choice = item;
    choice.classList.add('sliding');
    if (title) title.textContent = choice.querySelector('span').textContent + 'を記録';
  };
  nav.onpointercancel = nav.onlostpointercapture = reset;
  nav.onpointerup = e => {
    const button = start?.id === e.pointerId && choice;
    reset();
    if (!button) return;
    // The click following pointerup still targets the original button on iOS.
    const suppress = event => {
      if (event.isTrusted) { event.preventDefault(); event.stopImmediatePropagation(); }
    };
    nav.addEventListener('click', suppress, true);
    setTimeout(() => nav.removeEventListener('click', suppress, true), 350);
    button.click();
  };
}
