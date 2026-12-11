const compact = matchMedia('(max-width: 760px)');
const root = document.documentElement;
const viewport = window.visualViewport;
let dock = null;
let lastSlot;

const sizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => {
  if (dock) root.style.setProperty('--meal-dock-height', dock.offsetHeight + 'px');
});

function observeDock(next) {
  if (next === dock) return;
  sizeObserver?.disconnect();
  dock = next;
  root.classList.toggle('has-meal-dock', Boolean(dock));
  if (dock) sizeObserver?.observe(dock);
  else root.style.removeProperty('--meal-dock-height');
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
  observeDock(attach ? sidebar : null);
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
  const height = viewport?.height ?? window.innerHeight;
  const editing = document.activeElement?.matches(editor);
  if (!dock) {
    root.classList.remove('meal-dock-typing');
    return;
  }
  if (viewport && Math.abs(viewport.scale - 1) > 0.02) return;
  if (!editing || lastWidth !== window.innerWidth) {
    restingHeight = height;
    lastWidth = window.innerWidth;
  }
  const covered = Math.max(restingHeight, window.innerHeight) - height;
  root.classList.toggle('meal-dock-typing', Boolean(dock && editing && covered > 110));
}
viewport?.addEventListener('resize', updateKeyboard);
window.addEventListener('resize', updateKeyboard);
document.addEventListener('focusin', updateKeyboard);
document.addEventListener('focusout', () => requestAnimationFrame(updateKeyboard));
