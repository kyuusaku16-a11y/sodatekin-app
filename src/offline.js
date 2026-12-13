let registration = null, installPrompt = null;
let status = 'idle', onChange = () => {};
const available = 'serviceWorker' in navigator && window.isSecureContext;
export const offlineState = () => ({ available, status, installable: !!installPrompt, update: !!(registration?.active && registration.waiting) });
export async function watchOffline(callback) {
  onChange = callback;
  if (!available) return;
  try {
    const reg = await navigator.serviceWorker.getRegistration('./');
    // A worker registered by the parent site can also match this URL.
    if (reg && reg.scope === new URL('./', document.baseURI).href) {
      void trackInstallation(reg);
      if (reg.active) reg.update().catch(() => {});
      return;
    }
  } catch { /* Optional browser feature. */ }
  onChange();
}
function waitForInstall(worker) {
  return new Promise(resolve => {
    function check() {
      if (worker.state === 'installing' || worker.state === 'parsed') return;
      worker.removeEventListener('statechange', check);
      resolve(worker.state !== 'redundant');
    }
    worker.addEventListener('statechange', check);
    check();
  });
}
async function trackInstallation(reg) {
  if (registration !== reg) {
    registration = reg;
    reg.addEventListener('updatefound', () => {
      if (registration === reg) void trackInstallation(reg);
    });
  }
  const worker = reg.installing;
  if (reg.active || reg.waiting) {
    status = 'ready';
    worker?.addEventListener('statechange', () => onChange());
  } else if (worker) {
    status = 'loading'; onChange();
    const installed = await waitForInstall(worker);
    if (registration !== reg) return;
    if (reg.installing && reg.installing !== worker) return trackInstallation(reg);
    status = installed || reg.active || reg.waiting ? 'ready' : 'error';
  } else status = 'error';
  onChange();
}
export async function enableOffline() {
  if (!available || status === 'loading') return;
  status = 'loading'; onChange();
  try {
    const reg = await navigator.serviceWorker.register('./sw.js', { scope:'./', updateViaCache:'none' });
    await trackInstallation(reg);
  } catch { status = 'error'; onChange(); }
}
export function updateOffline() {
  if (!registration?.waiting) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), {once:true});
  registration.waiting.postMessage({type:'ACTIVATE_UPDATE'});
}
export async function checkOfflineUpdate() {
  if (!registration) return false;
  await registration.update();
  onChange();
  return !!(registration.waiting || registration.installing);
}
export async function installApp() {
  if (!installPrompt) return 'manual';
  const prompt = installPrompt; installPrompt = null;
  await prompt.prompt(); const choice = await prompt.userChoice; onChange(); return choice.outcome;
}
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt = event; onChange(); });
window.addEventListener('appinstalled', () => { installPrompt = null; onChange(); });
