import { icon } from './character.js';
import { startTimer, remainingSeconds, pauseTimer, resumeTimer, validTimer } from './timer.js';

export const EXTEND_SECONDS = 30;
// 残り時間を延ばす。終了後に押した場合は延ばした分だけ動き出す。保存形式（sessionStorage）は変えない。
export function extendTimer(timer, seconds = EXTEND_SECONDS, now = Date.now()) {
  const left = remainingSeconds(timer, now), remaining = Math.min(3600, left + seconds);
  if (!timer.running && left > 0) return { ...timer, remaining };
  const start = timer.running ? Math.max(now, timer.deadline) : now;
  const deadline = Math.min(start + seconds * 1000, now + 3600 * 1000);
  return { ...timer, remaining, deadline, running:true };
}

export function createRestTimer({ onFinish }) {
  const root = document.getElementById('rest-timer');
  const key = 'sodatekin.rest-timer';
  let timer = null, finished = false, wakeup, origin;
  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(() => {
      const style = document.documentElement.style;
      if (root.hidden) style.removeProperty('--rest-timer-height');
      else style.setProperty('--rest-timer-height', root.offsetHeight + 'px');
    });
    observer.observe(root);
  }
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    if (validTimer(saved)) {
      timer = saved;
      finished = !timer.running && timer.remaining === 0;
    }
  } catch { /* Timer remains usable without session storage. */ }
  function save() { try { timer ? sessionStorage.setItem(key, JSON.stringify(timer)) : sessionStorage.removeItem(key); } catch { /* Optional persistence. */ } }
  function markup() {
    clearTimeout(wakeup);
    root.hidden = !timer;
    document.body.classList.toggle('has-rest-timer', !!timer);
    if (!timer) { root.innerHTML = ''; syncSetLabel(); return; }
    root.innerHTML = `<div class="timer-readout"><div class="timer-caption">${icon('timer')}<span id="timer-state"></span></div><strong id="timer-digits" role="timer" aria-label="残り時間"></strong></div><button type="button" data-timer="toggle" id="timer-toggle"></button><button type="button" data-timer="extend" aria-label="休憩を${EXTEND_SECONDS}秒延ばす">＋${EXTEND_SECONDS}秒</button><button type="button" data-timer="restart" aria-label="同じ時間でもう一度">${icon('turn')}<span class="timer-button-label" aria-hidden="true">もう一度</span></button><button type="button" data-timer="close" aria-label="休憩をスキップしてタイマーを閉じる"><span>スキップ</span>${icon('close')}</button><span id="timer-announcement" class="sr-only" role="status" aria-live="polite"></span>`;
    tick();
  }
  function syncSetLabel() {
    const label = document.querySelector('#workout-sets-form [data-set-timer-label]');
    if (!label) return;
    const digits = root.querySelector('#timer-digits')?.textContent;
    label.textContent = !timer ? '休憩タイマー' : digits === '00:00' ? '休憩終了' :
      (timer.running ? '休憩 ' : '一時停止中 ') + digits;
  }
  function tick() {
    clearTimeout(wakeup);
    if (!timer) return;
    const seconds = remainingSeconds(timer);
    root.querySelector('#timer-digits').textContent = `${String(Math.floor(seconds / 60)).padStart(2,'0')}:${String(seconds % 60).padStart(2,'0')}`;
    root.querySelector('#timer-state').textContent = seconds === 0 ? '時間になりました' : timer.running ? 'ひと休みタイマー' : '一時停止中';
    syncSetLabel();
    const toggle = root.querySelector('#timer-toggle');
    toggle.textContent = seconds === 0 ? '完了' : timer.running ? '一時停止' : '再開';
    toggle.setAttribute('aria-label', seconds === 0 ? 'タイマーを完了する' : timer.running ? 'タイマーを一時停止' : 'タイマーを再開');
    root.classList.toggle('timer-finished', seconds === 0);
    root.querySelector('[data-timer=extend]').disabled = seconds >= 3600;
    if (seconds === 0 && !finished) {
      finished = true; timer = pauseTimer(timer); save();
      root.querySelector('#timer-announcement').textContent = 'タイマーの時間になりました。';
      onFinish?.();
    }
    if (timer.running && seconds > 0) {
      const untilNextSecond = timer.deadline - Date.now() - (seconds - 1) * 1000;
      wakeup = setTimeout(tick, Math.min(1000, Math.max(16, untilNextSecond)));
    }
  }
  root.addEventListener('click', event => {
    const action = event.target.closest('[data-timer]')?.dataset.timer;
    if (!timer || !action) return;
    const before = remainingSeconds(timer);
    if (action === 'close' || (action === 'toggle' && before === 0)) timer = null;
    else if (action === 'restart') { timer = startTimer(timer.duration); finished = false; }
    else if (action === 'extend') { timer = extendTimer(timer); finished = false; }
    else if (action === 'toggle') timer = timer.running ? pauseTimer(timer) : resumeTimer(timer);
    save(); markup();
    const announcement = action === 'extend' && root.querySelector('#timer-announcement');
    if (announcement) announcement.textContent = `${remainingSeconds(timer) - before}秒延ばしました。`;
    if (timer) {
      const pressed = root.querySelector(`[data-timer="${action}"]`);
      (pressed?.disabled ? root.querySelector('#timer-toggle') : pressed)?.focus({preventScroll:true});
    } else {
      const previous = origin?.isConnected && origin.getClientRects().length ? origin : document.querySelector('.navigation [aria-current="page"], #main');
      previous?.focus({preventScroll:true});
    }
  });
  document.addEventListener('visibilitychange', tick);
  markup();
  return { syncSetLabel, start(seconds, active = document.activeElement) {
    origin = active && active !== document.body && !root.contains(active) ? active : null;
    timer = startTimer(seconds); finished = false; save(); markup();
    root.querySelector('#timer-toggle').focus({preventScroll:true});
  } };
}
