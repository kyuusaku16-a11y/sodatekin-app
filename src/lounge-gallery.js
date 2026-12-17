// A classic script keeps the public artwork browsable when index.html is opened from disk.
(() => {
  const $ = selector => document.querySelector(selector);
  const base = '../../../src/assets/character/';
  const localFile = location.protocol === 'file:';
  const query = new URLSearchParams(location.search);
  if (!localFile && query.has('art') && !location.hash) {
    history.replaceState(history.state, '', location.href + '#collection');
  }
  let gender = query.get('companion') === 'male' ? 'male' : 'female';
  let side = query.get('side') === 'back' ? 'back' : 'front';
  const viewer = $('#viewer');
  const previous = $('[data-turn="-1"]');
  const next = $('[data-turn="1"]');
  let currentCard;
  let publicPanel, reviewReader, imageRequest, imageURL;
  const reviewTemplate = $('#review-template');
  if (!localFile && location.hash === '#review' && reviewTemplate && !$('nav a[href$="#review"]')) {
    const link = document.createElement('a');
    link.href = '#review';
    link.textContent = '作品確認';
    $('nav').append(link);
    reviewTemplate.replaceWith(reviewTemplate.content.cloneNode(true));
    publicPanel = $('#password-review-panel');
  }

  function makeCard(name, src, preview) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'card';
    button.dataset.src = src;
    const caption = document.createElement('strong');
    caption.textContent = name;
    button.append(preview, caption);
    return button;
  }

  function sceneCard([name, file], index) {
    const columns = gender === 'female' ? 4 : 2;
    const rows = Math.ceil(scenes[gender].length / columns);
    const image = document.createElement('span');
    image.className = 'art';
    image.style.backgroundImage = "url('illustrations/" + gender + "-previews.webp')";
    image.style.backgroundSize = columns * 100 + '% ' + rows * 100 + '%';
    const y = rows === 1 ? 0 : Math.floor(index / columns) * 100 / (rows - 1);
    image.style.backgroundPosition = (index % columns) * 100 / (columns - 1) + '% ' + y + '%';
    return makeCard(name, 'illustrations/' + gender + '-' + file + '.webp', image);
  }

  function poseCard(pose, index) {
    const preview = document.createElement('span');
    preview.className = 'art thumb';
    const frame = document.createElement('span');
    frame.className = 'frame';
    frame.style.setProperty('--thumb-ratio', '224 / 288');
    const count = companions[gender].length;
    const image = new Image();
    image.alt = '';
    image.src = base + 'poses/' + (gender === 'male' ? 'male/' : '') + 'pose-thumbnails.webp';
    image.style.width = count * 100 + '%';
    image.style.height = '200%';
    image.style.left = -index * 100 + '%';
    image.style.top = side === 'back' ? '-100%' : '0';
    frame.append(image);
    preview.append(frame);
    const card = makeCard(pose.name, pose[side], preview);
    card.dataset.detail = (gender === 'female' ? '女性' : '男性') + '・' + (side === 'back' ? '後ろ姿' : '正面');
    return card;
  }

  function renderShelves() {
    for (const button of document.querySelectorAll('[data-gender], [data-side]')) {
      button.setAttribute('aria-pressed', String(button.dataset.gender === gender || button.dataset.side === side));
    }
    $('#scenes').replaceChildren(...scenes[gender].map(sceneCard));
    const basicArt = base + (gender === 'male' ? 'growth/male-1.webp' : 'studio-f-ink-hd.webp');
    const preview = document.createElement('span');
    preview.className = 'art basic-pose';
    preview.style.backgroundImage = "url('" + basicArt + "')";
    preview.style.backgroundPositionY = side === 'back' ? 'bottom' : 'top';
    const basic = makeCard('基本の立ち姿', basicArt, preview);
    basic.dataset.atlas = side;
    basic.dataset.detail = (gender === 'female' ? '女性' : '男性') + '・' + (side === 'back' ? '後ろ姿' : '正面');
    $('#poses').replaceChildren(basic, ...companions[gender].map(poseCard));
  }

  function showSection() {
    const hasReview = Boolean($('[data-section="review"]'));
    const hash = location.hash.slice(1) || (hasReview && !publicPanel ? 'review' : 'illustrations');
    const section = ['studio', 'growth', 'poses'].includes(hash) ? 'studio'
      : hash === 'review' && hasReview ? 'review' : hash === 'collection' ? 'collection' : 'illustrations';
    for (const panel of document.querySelectorAll('[data-section]')) panel.hidden = panel.dataset.section !== section;
    for (const link of document.querySelectorAll('nav a')) {
      if (link.hash === '#' + section) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    if (section === 'review' && publicPanel && !reviewReader) {
      reviewReader = import('./password-review.js').then(({ installReview }) => installReview(publicPanel, () => {
        if (viewer.open && currentCard && !currentCard.isConnected) {
          viewer.close();
          discardPrivateImage();
        }
      })).catch(() => {
        publicPanel.querySelector('[data-review-status]').textContent = '作品確認を読み込めませんでした。再読み込みしてください。';
      });
    }
  }

  function discardPrivateImage() {
    if (imageRequest) imageRequest.abort();
    if (imageURL) URL.revokeObjectURL(imageURL);
    imageRequest = imageURL = null;
    if (currentCard?.dataset.sealedId) {
      $('#original').removeAttribute('href');
      $('#large').replaceChildren();
    }
  }

  async function showPrivateImage(card, image, original) {
    const request = new AbortController();
    imageRequest = request;
    const area = $('#large');
    const message = document.createElement('p');
    message.setAttribute('role', 'status');
    message.textContent = '原画を読み込み中…';
    area.replaceChildren(message);
    try {
      const read = await reviewReader;
      const blob = await read(card, request.signal);
      if (request.signal.aborted || currentCard !== card || !viewer.open) return;
      imageURL = URL.createObjectURL(blob);
      image.src = original.href = imageURL;
      original.hidden = false;
      area.replaceChildren(image);
    } catch {
      if (request.signal.aborted) return;
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'review-control';
      retry.textContent = '原画をもう一度読み込む';
      retry.addEventListener('click', () => showCard(card), { once: true });
      area.replaceChildren(retry);
    }
  }

  function showCard(card) {
    discardPrivateImage();
    currentCard = card;
    const shelf = card.closest('[data-shelf]');
    const cards = Array.from(shelf.children);
    const index = cards.indexOf(card);
    const title = (card.querySelector('strong') || card).textContent;
    const detail = card.dataset.detail || card.querySelector('small')?.textContent;
    $('#shelf-name').textContent = shelf.dataset.shelf + (detail ? ' · ' + detail : '');
    $('#position').textContent = (index + 1) + ' / ' + cards.length;
    $('#title').textContent = title;
    const original = $('#original');
    original.hidden = Boolean(card.dataset.sealedId);
    if (original.hidden) original.removeAttribute('href');
    else original.href = card.dataset.src;
    original.textContent = card.dataset.atlas ? '前後の元画像を開く ↗' : '元画像を開く ↗';
    const image = new Image();
    image.alt = title;
    if (!card.dataset.sealedId) image.src = card.dataset.src;
    if (card.dataset.sealedId) {
      showPrivateImage(card, image, original);
    } else if (card.dataset.atlas) {
      const frame = document.createElement('span');
      frame.className = card.dataset.atlas === 'back' ? 'atlas rear' : 'atlas';
      frame.append(image);
      $('#large').replaceChildren(frame);
    } else {
      $('#large').replaceChildren(image);
    }
    const focus = document.activeElement;
    previous.disabled = index === 0;
    next.disabled = index === cards.length - 1;
    if (!viewer.open) viewer.showModal();
    else if (focus === previous && previous.disabled || focus === next && next.disabled) {
      (cards.length === 1 ? $('.dismiss') : previous.disabled ? next : previous).focus({ preventScroll: true });
    }
  }

  function openCard(card, turn = false) {
    const entry = { shelf: card.closest('[data-shelf]').id, src: card.dataset.src };
    const url = new URL(location.href);
    if (!localFile && card.dataset.art) url.searchParams.set('art', card.dataset.art);
    const state = { ...history.state, loungeArt: entry };
    if (turn) history.replaceState(state, '', url);
    else history.pushState(state, '', url);
    showCard(card);
  }

  function turnPage(step) {
    const target = step < 0 ? currentCard.previousElementSibling : currentCard.nextElementSibling;
    if (target) openCard(target, true);
  }

  function closeViewer() {
    if (viewer.open) history.back();
  }

  function syncView() {
    const params = new URLSearchParams(location.search);
    const selectedGender = params.get('companion') === 'male' ? 'male' : 'female';
    const selectedSide = params.get('side') === 'back' ? 'back' : 'front';
    if (!localFile && (selectedGender !== gender || selectedSide !== side)) {
      gender = selectedGender;
      side = selectedSide;
      renderShelves();
    }
    showSection();
    const entry = history.state?.loungeArt;
    const shelf = entry && document.getElementById(entry.shelf);
    const card = shelf && !shelf.closest('[hidden]') && Array.from(shelf.children).find(item => item.dataset.src === entry.src);
    if (card) {
      showCard(card);
    } else if (viewer.open) {
      discardPrivateImage();
      viewer.close();
      const target = currentCard.isConnected ? currentCard : $('#album-heading');
      if (!target.closest('[hidden]')) target.focus();
      currentCard = null;
    }
  }

  document.addEventListener('click', event => {
    const card = event.target.closest('button[data-src]');
    if (card) return openCard(card);
    const filter = event.target.closest('button[data-gender], button[data-side]');
    if (!filter) return;
    gender = filter.dataset.gender || gender;
    side = filter.dataset.side || side;
    if (!localFile) {
      const url = new URL(location.href);
      url.searchParams.set('companion', gender);
      url.searchParams.set('side', side);
      history.replaceState(history.state, '', url);
    }
    renderShelves();
  });
  previous.addEventListener('click', () => turnPage(-1));
  next.addEventListener('click', () => turnPage(1));
  $('.dismiss').addEventListener('click', closeViewer);
  viewer.addEventListener('cancel', event => { event.preventDefault(); closeViewer(); });
  viewer.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      turnPage(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closeViewer();
  });
  window.addEventListener('popstate', syncView);
  window.addEventListener('hashchange', showSection);
  renderShelves();
  syncView();

  const appURL = localFile ? 'http://127.0.0.1:5212/' : '../../../';
  const appLink = $('#app-link');
  const fromMenu = query.get('from') === 'menu' || history.state?.diaryAlbumTab === 'menu';
  const fromAlbum = fromMenu || Boolean(history.state?.diaryAlbumTab) || query.get('from') === 'calendar' || location.hash === '#collection';
  const returnLabel = fromMenu ? 'メニューを開く' : 'カレンダーを開く';
  appLink.href = appURL + (fromMenu ? '#menu' : fromAlbum || location.hash === '#review' ? '#journey' : '');
  if (fromAlbum && !localFile) appLink.lastChild.textContent = '日誌の' + returnLabel;
  if (fromAlbum && !localFile) {
    const diary = new URL(appURL, location.href);
    const source = document.referrer && new URL(document.referrer);
    const openedFromDiary = history.length === 1 && source && source.origin === diary.origin &&
      [diary.pathname, diary.pathname + 'index.html'].includes(source.pathname);
    if (history.state?.diaryAlbumTab || openedFromDiary) {
      // The diary opens the album in a separate tab and keeps the initiating view.
      function rememberDiaryTab() {
        if (!history.state?.diaryAlbumTab) history.replaceState({ ...history.state, diaryAlbumTab: fromMenu ? 'menu' : 'calendar' }, '');
      }
      rememberDiaryTab();
      window.addEventListener('hashchange', rememberDiaryTab);
      appLink.lastChild.textContent = '画集を閉じて日誌に戻る';
      appLink.addEventListener('click', function closeAlbum(event) {
        if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        window.close();
        // If the browser keeps this tab open, offer both the manual return and a working link.
        if (window.closed) return;
        appLink.removeEventListener('click', closeAlbum);
        appLink.lastChild.textContent = returnLabel;
        const hint = document.createElement('p');
        hint.className = 'album-intro';
        hint.setAttribute('role', 'status');
        appLink.after(hint);
        hint.textContent = '元の日誌に戻るには、ブラウザでこの画集のタブを閉じてください。';
      });
    }
  }
  if (localFile) {
    const local = document.createElement('a');
    local.href = appURL + 'output/imagegen/lounge-companions/index.html#collection';
    local.textContent = 'アプリの記録でコレクションを開く';
    $('#album-status').replaceChildren(local);
  } else {
    import('./album-gallery.js').then(({ loadAlbum }) => {
      loadAlbum(() => {
        const entry = history.state?.loungeArt;
        if (entry?.shelf !== 'album-cards') return;
        const card = Array.from($('#album-cards').children).find(item => item.dataset.src === entry.src);
        if (card) showCard(card);
        else history.back();
      });
      // A reward link can be opened in a fresh tab. Give it a real shelf to go back to.
      const url = new URL(location.href);
      if (url.hash !== '#collection' || !url.searchParams.has('art') || history.state?.loungeArt) return;
      const requested = url.searchParams.get('art');
      const replacement = { 'stage-peace': 'window-ribbon', rainwalk: 'monochrome-duet' };
      const card = Array.from($('#album-cards').children).find(item => item.dataset.art === (replacement[requested] ?? requested));
      url.searchParams.delete('art');
      history.replaceState(history.state, '', url);
      if (card) openCard(card);
    }).catch(() => {
      $('#album-status').textContent = '記録で集めた原画を読み込めませんでした。画面を再読み込みしてください。';
    });
  }
})();
