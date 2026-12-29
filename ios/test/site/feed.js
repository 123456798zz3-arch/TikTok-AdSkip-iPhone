// Лента двойника: разметка и повадки как у настоящей, снято 28.12.2026. В карточках рядом с текущей есть плеер, в дальних пусто.
(async () => {
  const items = await (await fetch('/stand.json')).json(), app = document.getElementById('app'), b = app.dataset.layout === 'b';
  const h = (tag, attributes = {}, ...inside) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attributes)) e.setAttribute(k, v);
    e.append(...inside);
    return e;
  };
  const icon = name => h('div', {role: 'button', tabindex: '0', 'data-e2e': `${name}-icon`}, h('span', {}, '●'), h('strong', {'data-e2e': `${name}-count`}, '11'));
  const main = h('main', {id: 'main-content-homepage_hot'}), list = h('div', {id: 'column-list-container'});
  const column = b ? h('div', {'data-e2e': 'anchoring-player-column', style: 'position:relative'}, list) : list, chrome = h('div', {'data-e2e': 'anchoring-chrome-host'});
  if (b) column.append(chrome);
  main.append(column);
  app.append(main);
  const cards = items.map((_, i) => h('article', {'data-scroll-index': i, 'data-e2e': 'recommend-list-item-container'}));
  list.append(...cards);

  const LAG = 600;
  let muted = true, now = -1;
  window.stand = {log: [], items};
  function fill(i) {
    const card = cards[i], item = items[i];
    if (!card || card.firstChild) return;
    card.id = `one-column-item-${i}`;
    const section = h('section', {id: `media-card-${i}`, tabindex: '0', 'data-e2e': 'feed-video'});
    const box = h('div', {style: 'width:100%;height:100%;position:relative'});
    section.append(box);
    if (item.kind === 'live') section.replaceChildren(h('div', {'data-e2e': 'anchoring-live-frame', style: 'width:100%;height:100%'}, h('a', {href: `/@avtor_${i}/live`, style: 'display:block;width:100%;height:100%'}, h('video', {style: 'width:100%;height:100%'}))));
    else if (item.kind === 'photo') {
      section.dataset.playerItemId = item.id;
      const tune = h('audio', {src: items.find(x => x.video?.playAddr).video.playAddr, loop: ''});
      tune.muted = muted;
      box.append(h('div', {class: 'swiper'}, h('div', {'data-swiper-slide-index': '0'}, h('img', {alt: ''}))), tune);
    }
    else {
      const v = h('video', {playsinline: '', style: 'width:100%;height:100%;position:absolute', loop: ''});
      v.muted = muted;
      v.src = item.video.playAddr;
      v.preload = 'auto';
      for (const type of ['seeking', 'ended', 'pause', 'play']) v.addEventListener(type, () => window.stand.log.push([type, i, Math.round(v.currentTime * 1000)]));
      box.append(h('div', {id: `xgwrapper-0-${item.id}`}, h('div', {}, v)));
      section.addEventListener('click', () => v.paused ? v.play() : v.pause());
    }
    // Кнопка звука самого сайта. О звуке, который включили мимо неё, сайт не знает.
    const volume = h('button', {}, '♪');
    volume.addEventListener('click', e => {
      e.stopPropagation();
      muted = !muted;
      document.querySelectorAll('article video, article audio').forEach(v => { v.muted = muted; });
    });
    if (item.kind !== 'live') box.append(h('div', {'data-key-interaction': 'video_mute', style: 'position:absolute;right:12px;top:12px'}, volume));
    if (!b && item.kind === 'ad') box.append(h('div', {'data-e2e': 'ad-tag', style: 'position:absolute;left:12px;bottom:90px'}, h('span', {}, 'Реклама')));
    if (!b) box.append(h('div', {style: 'position:absolute;left:12px;bottom:40px'}, h('a', {href: `/@${item.author.uniqueId}`}, item.author.nickname), h('div', {'data-e2e': 'video-desc'}, item.desc)));
    card.append(h('div', {style: 'display:flex;align-items:flex-end'}, section, ...b ? [] : [h('section', {class: 'bar'}, h('div', {}, h('a', {'data-e2e': 'video-author-avatar', href: `/@${item.author.uniqueId}`}, '◯')), icon('like'), icon('comment'), icon('favorite'), icon('share'))]));
  }
  function show(i) {
    if (i === now) return;
    now = i;
    cards.forEach((c, k) => {
      if (Math.abs(k - i) <= 1) fill(k);
      else c.replaceChildren();
      const v = c.querySelector('[id^=xgwrapper] video, audio');
      if (!v) return;
      if (k === i) {
        v.muted = muted;
        v.play().catch(e => window.stand.log.push([e.name, k, 0]));
      } else {
        v.pause();
        v.currentTime = 0;
      }
    });
    // Подписи в общем слое сайт меняет позже, чем карточку.
    if (b) setTimeout(() => {
      if (i !== now) return;
      const item = items[i];
      chrome.replaceChildren(h('div', {}, h('div', {'data-e2e': 'anchoring-engagement-vertical'}, h('section', {}, icon('like'), icon('comment'), icon('favorite'), icon('share'))),
        h('div', {'data-e2e': 'anchoring-description-layer'}, ...item.kind === 'ad' ? [h('div', {'data-e2e': 'ad-tag'}, h('span', {}, 'Реклама'))] : [], h('div', {'data-e2e': 'cinema-creator-identity'}, h('a', {'data-e2e': 'video-author-avatar', href: `/@${item.author.uniqueId}`}, item.author.nickname)))));
    }, LAG);
  }
  new IntersectionObserver(all => {
    for (const x of all) if (x.isIntersecting) show(Number(x.target.dataset.scrollIndex));
  }, {root: list, threshold: .6}).observe(cards[0]);
  const io = new IntersectionObserver(all => {
    for (const x of all) if (x.isIntersecting) show(Number(x.target.dataset.scrollIndex));
  }, {root: list, threshold: .6});
  cards.forEach(c => io.observe(c));
  /** Окно входа поверх ленты: лента под ним заперта. */
  window.stand.gate = on => {
    app.inert = on;
    list.style.overflowY = on ? 'hidden' : '';
    if (on) document.body.append(h('div', {id: 'login-modal', role: 'dialog', style: 'position:fixed;inset:80px 20px;background:#333;z-index:3000'}, 'Вход'));
    else document.getElementById('login-modal')?.remove();
  };
})();
