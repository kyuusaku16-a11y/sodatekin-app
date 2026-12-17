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
async function checkShell(worker, repair = false) {
  if (!worker?.postMessage) return true;
  return new Promise(resolve => {
    const {port1, port2} = new MessageChannel();
    function finish(ready) {
      clearTimeout(timeout);
      port1.close();
      resolve(ready);
    }
    const timeout = setTimeout(() => finish(false), repair ? 60000 : 5000);
    port1.onmessage = event => finish(event.data?.ready === true);
    try { worker.postMessage({type:'CHECK_SHELL', repair}, [port2]); }
    catch { finish(false); }
  });
}

async function trackInstallation(reg, repair = false) {
  if (registration !== reg) {
    registration = reg;
    reg.addEventListener('updatefound', () => {
      if (registration === reg) void trackInstallation(reg);
    });
  }
  const worker = reg.installing;
  if (reg.active || reg.waiting) {
    const active = reg.active || reg.waiting;
    const ready = await checkShell(active, repair && !reg.waiting);
    if (registration !== reg || active !== (reg.active || reg.waiting)) return;
    status = ready ? 'ready' : 'missing';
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
  const repair = status === 'missing';
  status = 'loading'; onChange();
  try {
    const reg = await navigator.serviceWorker.register('./sw.js', { scope:'./', updateViaCache:'none' });
    await trackInstallation(reg, repair);
  } catch { status = 'error'; onChange(); }
}
export function updateOffline() {
  if (!registration?.waiting) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), {once:true});
  registration.waiting.postMessage({type:'ACTIVATE_UPDATE'});
}
export async function checkOfflineUpdate() {
  if (!registration) return false;
  try {
    if (navigator.onLine === false) throw new Error('オフラインです。');
    await registration.update();
  }
  finally { await trackInstallation(registration); }
  return !!(registration.waiting || registration.installing);
}
export async function installApp() {
  if (!installPrompt) return 'manual';
  const prompt = installPrompt; installPrompt = null;
  await prompt.prompt(); const choice = await prompt.userChoice; onChange(); return choice.outcome;
}
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt = event; onChange(); });
window.addEventListener('appinstalled', () => { installPrompt = null; onChange(); });
