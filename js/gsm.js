// Gedrag van de gsm-versie: herovideo, jaarkiezer, beeldkijker en de stappen van een aanvraag.
(() => {
  const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
  const rustig = matchMedia('(prefers-reduced-motion: reduce)');

  // Herovideo: stil bij minder beweging of databesparing
  const video = $('.hero-video');
  if (video) {
    const knop = $('.pauze');
    let zelfStil = rustig.matches || navigator.connection?.saveData;
    const toon = () => { knop.classList.toggle('stil', video.paused); knop.setAttribute('aria-label', video.paused ? 'Speel video' : 'Pauzeer video'); };
    const speel = () => { if (!video.src) video.src = video.dataset.bron; video.play().catch(toon); };
    knop.hidden = false;
    ['play', 'pause'].forEach(n => video.addEventListener(n, toon));
    knop.addEventListener('click', () => { zelfStil = !video.paused; zelfStil ? video.pause() : speel(); });
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !zelfStil) speel(); else video.pause(); }).observe($('.hero'));
    toon();
  }

  // Verhaal: het jaar dat je leest licht op in de kiezer
  const kiezer = $('.jaren');
  if (kiezer) {
    const jaren = $$('.jaar'), links = $$('a', kiezer);
    let vorig = -1, wacht = 0;
    const toon = () => {
      wacht = 0;
      const lijn = innerHeight * .4, i = scrollY + innerHeight >= document.documentElement.scrollHeight - 2 ? jaren.length - 1 : jaren.findLastIndex(j => j.getBoundingClientRect().top <= lijn);
      if (i === vorig) return;
      vorig = i;
      links.forEach((a, n) => n === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      if (i >= 0) kiezer.scrollTo({ left: links[i].offsetLeft - (kiezer.clientWidth - links[i].offsetWidth) / 2, behavior: rustig.matches ? 'auto' : 'smooth' });
    };
    addEventListener('scroll', () => { wacht ||= requestAnimationFrame(toon); }, { passive: true });
    toon();
  }

  // Live: de beelden van één avond. De terugknop van de gsm sluit de kijker.
  const kijker = $('.kijker');
  if (kijker) {
    const spoor = $('.spoor', kijker), stukjes = $('.stukjes', kijker), [vorige, volgende] = ['vorige', 'volgende'].map(d => $(`[data-doe=${d}]`, kijker));
    let beelden = [], hier = 0;
    const toon = i => {
      hier = i;
      $('.tekst', kijker).textContent = beelden[i].tekst;
      $('.teller', kijker).textContent = `${i + 1} van ${beelden.length}`;
      [...stukjes.children].forEach((s, n) => s.classList.toggle('aan', n <= i));
      vorige.disabled = i === 0; volgende.disabled = i === beelden.length - 1;
      $$('video', spoor).forEach(v => { if (v.parentElement !== spoor.children[i]) v.pause(); });
    };
    const open = link => {
      beelden = REEKSEN[link.dataset.album][1];
      $('h2', kijker).textContent = link.dataset.naam;
      $('.kijker-kop p', kijker).textContent = link.dataset.waar;
      stukjes.replaceChildren(...beelden.map(() => document.createElement('i')));
      spoor.replaceChildren(...beelden.map((b, i) => {
        const vak = document.createElement('div'), el = document.createElement(b.video ? 'video' : 'img');
        if (b.video) {
          Object.assign(el, { src: `../media/video/${b.video}.mp4`, poster: `../media/video/${b.video}.webp`, controls: true, preload: 'none', playsInline: true });
          el.setAttribute('aria-label', b.tekst);
        } else {
          vak.classList.toggle('staand', !!b.staand);
          Object.assign(el, { alt: b.tekst, decoding: 'async', loading: i < 2 ? 'eager' : 'lazy' });
          el.src = `../media/foto/${b.naam}-${b.klein ? 640 : 1200}.webp`;
        }
        vak.append(el);
        return vak;
      }));
      kijker.showModal();
      spoor.scrollLeft = 0;
      toon(0);
      spoor.focus({ preventScroll: true });
    };
    const bijAdres = () => {
      const link = $$('[data-album]').find(a => a.dataset.album === location.hash.slice(1));
      if (link && !kijker.open) open(link); else if (!link && kijker.open) kijker.close();
    };
    $$('[data-album]').forEach(a => a.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      history.pushState({ kijker: true }, '', `#${a.dataset.album}`);
      open(a);
    }));
    kijker.addEventListener('close', () => {
      spoor.replaceChildren();
      if (!location.hash) return;
      if (history.state?.kijker) history.back(); else history.replaceState(null, '', location.pathname);
    });
    addEventListener('popstate', bijAdres);
    const ga = d => { const i = Math.min(beelden.length - 1, Math.max(0, hier + d)); spoor.scrollTo({ left: i * spoor.clientWidth, behavior: rustig.matches ? 'auto' : 'smooth' }); toon(i); };
    const gestopt = () => { if (!kijker.open) return; const i = Math.round(spoor.scrollLeft / spoor.clientWidth); if (i !== hier) toon(i); };
    let wacht;
    if ('onscrollend' in window) spoor.addEventListener('scrollend', gestopt);
    else spoor.addEventListener('scroll', () => { clearTimeout(wacht); wacht = setTimeout(gestopt, 150); });
    addEventListener('resize', () => { if (kijker.open) spoor.scrollTo({ left: hier * spoor.clientWidth, behavior: 'instant' }); });
    kijker.addEventListener('click', e => { const d = e.target.closest('[data-doe]')?.dataset.doe; if (d === 'sluit') kijker.close(); else if (d) ga(d === 'volgende' ? 1 : -1); });
    kijker.addEventListener('keydown', e => { if (e.target.tagName === 'VIDEO') return; const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); ga(d); } });
    bijAdres();
  }

  // Boeken in stappen. js/boeken.js rekent en maakt de mail; hier enkel welke stap in beeld is.
  const form = $('#aanvraag');
  if (form) {
    const stappen = $$('.stap'), prijs = $('#prijs'), som = $('.som');
    const nu = () => $('.stap.hier').dataset.stap;
    const naar = (stap, focus = true) => {
      if (stap === 'klaar' && $('.klaar').hidden) stap = '';
      const doel = stappen.find(s => s.dataset.stap === stap) ?? stappen[0];
      if (doel.classList.contains('hier')) return;
      stappen.forEach(s => s.classList.toggle('hier', s === doel));
      $('meta[name=theme-color]').content = stap === 'klaar' ? '#2f35a0' : '#eceff5';
      scrollTo({ top: 0, behavior: 'instant' });
      if (focus) $('.titel', doel).focus({ preventScroll: true });
    };
    const reken = () => ['strong', 'span'].forEach(s => { $(s, som).textContent = $(s, prijs).textContent; });
    form.addEventListener('change', reken);
    addEventListener('pageshow', reken);
    addEventListener('popstate', () => naar(location.hash.slice(1)));
    $('[href="#gegevens"]').addEventListener('click', e => { e.preventDefault(); history.pushState({ stap: 1 }, '', '#gegevens'); naar('gegevens'); });
    $('.terug').addEventListener('click', e => { e.preventDefault(); if (history.state?.stap) history.back(); else { history.replaceState(null, '', location.pathname); naar(''); } });
    // Enter bij de prijskeuze gaat naar de volgende stap in plaats van een leeg formulier te versturen
    document.addEventListener('submit', e => { if (nu() === '') { e.preventDefault(); e.stopPropagation(); $('[href="#gegevens"]').click(); } }, true);
    form.addEventListener('klaar', () => { history.pushState({ stap: 2 }, '', '#klaar'); naar('klaar', false); });
    reken();
    naar(location.hash.slice(1), false);
  }
})();
