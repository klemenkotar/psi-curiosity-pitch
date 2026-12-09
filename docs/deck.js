(() => {
  const deck = document.getElementById('deck');
  const slides = Array.from(deck.querySelectorAll('.slide'));
  const byId = new Map(slides.map(slide => [slide.dataset.id, slide]));
  const canonicalOrder = slides.map(slide => slide.dataset.id);
  const routes = {
    thesis: canonicalOrder,
    scene: ['cover','adapt','curiosity','signals','advantages','tokens','evidence','controls','refinery','recipe','people','company']
  };
  const summaries = {
    thesis: 'Start with three sources of feedback, then develop the advantages of PSI.',
    scene: 'Start with the drawer, then explain the modeling framework behind the experiment.'
  };
  const outline = document.getElementById('outline');
  const outlineButton = document.getElementById('open-outline');
  const gallery = document.getElementById('gallery');
  const galleryLink = document.getElementById('gallery-link');
  const grid = document.getElementById('gallery-grid');
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  const thumbnail = document.documentElement.classList.contains('thumbnail');
  let route = 'thesis', id = 'cover', lastSlide = 'cover';
  const number = key => String(canonicalOrder.indexOf(key) + 1).padStart(2, '0');
  const resizePreviews = new ResizeObserver(entries => {
    for (const entry of entries) {
      entry.target.style.setProperty('--scale', entry.contentRect.width / 1280);
    }
  });

  function buildGallery() {
    // Each thumbnail renders the same slide source as the full presentation.
    if (!grid.children.length) {
      const fragment = document.createDocumentFragment();
      for (const slide of slides) {
        const key = slide.dataset.id;
        const card = document.createElement('a');
        card.className = 'gallery-card';
        card.dataset.key = key;
        const frame = document.createElement('div');
        frame.className = 'gallery-frame';
        frame.setAttribute('aria-hidden','true');
        const preview = document.createElement('iframe');
        const url = new URL(location.href);
        url.searchParams.set('thumbnail','1');
        url.hash = 'thesis/' + key;
        preview.src = url.href;
        preview.loading = 'lazy';
        preview.tabIndex = -1;
        preview.inert = true;
        preview.title = 'Preview of slide ' + number(key);
        frame.append(preview);
        const caption = document.createElement('div');
        caption.className = 'gallery-caption';
        const n = document.createElement('b');
        n.textContent = number(key);
        caption.append(n, document.createTextNode(slide.dataset.name));
        card.append(frame, caption);
        fragment.append(card);
        resizePreviews.observe(frame);
      }
      grid.append(fragment);
    }
    for (const card of grid.children) card.href = '#' + route + '/' + card.dataset.key;
  }

  function show() {
    const [requestedRoute, target] = location.hash.slice(1).split('/');
    route = Object.hasOwn(routes, requestedRoute) ? requestedRoute : 'thesis';
    const redirects = {prompts:'tokens', reality:'signals', robotics:'people', requirements:'advantages', exploration:'curiosity', body:'people'};
    id = Object.hasOwn(redirects, target) ? redirects[target] : target;
    const inGallery = id === 'gallery' && !thumbnail;
    if (!inGallery && !byId.has(id)) id = 'cover';
    document.body.classList.toggle('in-gallery', inGallery);
    gallery.hidden = !inGallery;
    slides.forEach(slide => slide.classList.toggle('active', slide.dataset.id === id));
    if (inGallery) {
      buildGallery();
      document.title = 'Slide gallery · PSI Curiosity';
    } else {
      lastSlide = id;
      const idx = routes[route].indexOf(id);
      prev.disabled = idx === 0;
      next.disabled = idx === routes[route].length - 1;
      document.getElementById('count').textContent = number(id) + ' / ' + slides.length;
      document.getElementById('chapter').textContent = byId.get(id).dataset.section.split(' · ')[0];
      document.title = number(id) + '. ' + byId.get(id).dataset.name + ' · PSI Curiosity';
    }
    galleryLink.href = '#' + route + '/' + (inGallery ? lastSlide : 'gallery');
    galleryLink.querySelector('span').textContent = inGallery ? 'Present' : 'Gallery';
    document.querySelector('.brand').href = '#' + route + '/cover';
    if (outline.open) outline.close();
    window.scrollTo(0, 0);
  }

  function step(delta) {
    const order = routes[route];
    const target = order[order.indexOf(id) + delta];
    if (target) location.hash = route + '/' + target;
  }
  function fillOutline(selected) {
    document.querySelectorAll('[data-route]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.route === selected)));
    document.getElementById('route-summary').textContent = summaries[selected];
    document.getElementById('outline-list').replaceChildren(...routes[selected].map(key => {
      const li = document.createElement('li'), a = document.createElement('a'), n = document.createElement('span');
      a.href = '#' + selected + '/' + key;
      if (route === selected && id === key) a.setAttribute('aria-current','page');
      n.textContent = number(key);
      a.append(n,document.createTextNode(byId.get(key).dataset.name));
      a.addEventListener('click', () => outline.close());
      li.append(a);
      return li;
    }));
  }
  outlineButton.addEventListener('click', () => { fillOutline(route); outline.showModal(); });
  document.getElementById('close-outline').addEventListener('click', () => outline.close());
  document.querySelectorAll('[data-route]').forEach(b => b.addEventListener('click', () => fillOutline(b.dataset.route)));
  outline.addEventListener('click', e => {
    if (e.target !== outline) return;
    const r = outline.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) outline.close();
  });
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey || outline.open || thumbnail) return;
    if (e.key.toLowerCase() === 'g' || (id === 'gallery' && e.key === 'Escape')) { galleryLink.click(); return; }
    if (e.key.toLowerCase() === 'o') { outlineButton.click(); return; }
    if (id === 'gallery' || (e.key === ' ' && ['BUTTON','A'].includes(e.target.tagName))) return;
    if (['ArrowRight','PageDown',' '].includes(e.key)) { e.preventDefault(); step(1); }
    if (['ArrowLeft','PageUp'].includes(e.key)) { e.preventDefault(); step(-1); }
    if (e.key === 'Home') { e.preventDefault(); location.hash = route + '/cover'; }
    if (e.key === 'End') { e.preventDefault(); location.hash = route + '/' + routes[route].at(-1); }
  });
  let touch = null;
  deck.addEventListener('touchstart', e => { touch = e.touches.length === 1 ? [e.touches[0].clientX,e.touches[0].clientY] : null; }, {passive:true});
  deck.addEventListener('touchcancel', () => { touch = null; });
  deck.addEventListener('touchend', e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch[0], dy = e.changedTouches[0].clientY - touch[1];
    touch = null;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 2) step(dx < 0 ? 1 : -1);
  }, {passive:true});
  window.addEventListener('beforeprint', () => routes[route].forEach(key => deck.append(byId.get(key))));
  window.addEventListener('hashchange', show);
  show();
})();
