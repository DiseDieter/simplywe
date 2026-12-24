// Menu, herovideo en de affiches van de geschiedenis.
(() => {
  const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
  const rustig = matchMedia('(prefers-reduced-motion: reduce)');

  // Kop en menu
  const kop = $('.kop'), menuknop = $('.menuknop'), hero = $('.hero');
  const menu = open => { kop.classList.toggle('open', open); menuknop.setAttribute('aria-expanded', open); menuknop.textContent = open ? 'Sluit' : 'Menu'; };
  menuknop.addEventListener('click', () => menu(!kop.classList.contains('open')));
  $('#menu').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && kop.classList.contains('open')) { menu(false); menuknop.focus(); } });
  if (hero) new IntersectionObserver(([e]) => kop.classList.toggle('vast', !e.isIntersecting), { rootMargin: '-72px 0px 0px' }).observe(hero);

  // Herovideo: op gsm een staand beeld, stil bij minder beweging of databesparing
  const video = $('.hero-video'), pauze = $('.pauze');
  if (video) {
    const gsm = matchMedia('(max-aspect-ratio: 4/5)').matches;
    if (gsm) video.poster = video.dataset.gsmPoster;
    let zelfStil = rustig.matches || navigator.connection?.saveData;
    const toon = () => { pauze.classList.toggle('stil', video.paused); $('span', pauze).textContent = video.paused ? 'Speel video' : 'Pauzeer video'; };
    const speel = () => { if (!video.src) video.src = gsm ? video.dataset.gsm : video.dataset.groot; video.play().catch(toon); };
    pauze.hidden = false;
    ['play', 'pause'].forEach(n => video.addEventListener(n, toon));
    pauze.addEventListener('click', () => { zelfStil = !video.paused; zelfStil ? video.pause() : speel(); });
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !zelfStil) speel(); else video.pause(); }).observe(hero);
    toon();
  }

  // Geschiedenis: één rij kaartjes die langzaam doorschuift en na het laatste snel terugspoelt naar het begin
  const rij = $('.affiches');
  if (rij) {
    const kaartjes = $$('.affiche', rij), jaren = $$('.jaarkiezer a'), knop = $('.vanzelf'), pijlen = $$('[data-blader]');
    const RUST = 3500, RUST_EINDE = 2500, RUST_BEGIN = 1200, TERUG = 1500;   // in milliseconden
    let plek = [], breed = 0;
    const meet = () => { const rand = parseFloat(getComputedStyle(rij).scrollPaddingLeft) || 0; plek = kaartjes.map(a => a.offsetLeft - rand); breed = innerWidth; };
    const zet = x => rij.scrollTo({ left: x, behavior: 'instant' });
    const max = () => rij.scrollWidth - rij.clientWidth;
    const einde = () => rij.scrollLeft >= max() - 1.5;
    const dichtst = () => plek.reduce((best, x, i) => Math.abs(x - rij.scrollLeft) < Math.abs(plek[best] - rij.scrollLeft) ? i : best, 0);

    let gekozen = null, wacht = 0;
    const toon = () => {
      wacht = 0;
      const jaar = gekozen ?? (einde() ? kaartjes.at(-1) : kaartjes[dichtst()]).dataset.jaar;
      jaren.forEach(a => a.textContent === jaar ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      pijlen[0].disabled = rij.scrollLeft < 2;
    };

    // vanzelf schuiven, in beeldpunten per seconde
    let aan = !rustig.matches, inBeeld = false, rustTot = 0, vorige = 0, x = 0, lus = 0, spoel = 0, opEinde = false;
    const stopSpoelen = () => { cancelAnimationFrame(spoel); spoel = 0; };
    const bediend = () => { stopSpoelen(); opEinde = false; rustTot = performance.now() + RUST; };
    const spoelTerug = () => {
      stopSpoelen(); gekozen = null;
      if (rustig.matches) return zet(0);
      const van = rij.scrollLeft, start = performance.now();
      const stap = t => {
        const d = Math.min(1, Math.max(0, (t - start) / TERUG));
        zet(van * (1 - (d < .5 ? 2 * d * d : 1 - (2 - 2 * d) ** 2 / 2)));
        if (d < 1) spoel = requestAnimationFrame(stap); else { spoel = 0; rustTot = t + RUST_BEGIN; }
      };
      spoel = requestAnimationFrame(stap);
    };
    const toetsen = () => [rij, $('.jaarkiezer')].some(d => d.contains(document.activeElement) && document.activeElement !== knop && document.activeElement.matches(':focus-visible'));
    const schuif = t => {
      lus = requestAnimationFrame(schuif);
      const dt = Math.min(.05, (t - vorige) / 1000);
      vorige = t;
      if (spoel || t < rustTot || toetsen()) { x = rij.scrollLeft; return; }
      gekozen = null;
      if (einde()) {   // het laatste kaartje blijft even staan, dan terug
        if (opEinde) { opEinde = false; spoelTerug(); } else { opEinde = true; rustTot = t + RUST_EINDE; }
        return;
      }
      if (Math.abs(x - rij.scrollLeft) > 2) x = rij.scrollLeft;
      x = Math.min(max(), x + dt * (breed < 940 ? 45 : 60) * Math.min(1, (t - rustTot) / 800 + .05));
      zet(x);
    };
    const regel = () => {
      cancelAnimationFrame(lus); lus = 0;
      if (aan && inBeeld) { x = rij.scrollLeft; vorige = performance.now(); rustTot = Math.max(rustTot, vorige); lus = requestAnimationFrame(schuif); }
      knop.classList.toggle('stil', !aan);
      knop.setAttribute('aria-label', aan ? 'Laat de rij stilstaan' : 'Laat de rij schuiven');
    };

    const naar = i => { bediend(); rij.scrollTo({ left: plek[i], behavior: rustig.matches ? 'auto' : 'smooth' }); };
    jaren.forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      gekozen = a.textContent;
      naar(kaartjes.findIndex(k => k.dataset.jaar === gekozen));
      toon();
    }));
    pijlen.forEach(k => k.addEventListener('click', () => {
      gekozen = null;
      if (k.dataset.blader < 0) naar(Math.max(0, plek.findLastIndex(p => p < rij.scrollLeft - 24)));
      else if (einde()) { bediend(); spoelTerug(); }
      else naar(plek.findIndex((p, i) => p > rij.scrollLeft + 24 || i === plek.length - 1));
    }));
    ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown'].forEach(n => rij.addEventListener(n, e => {
      if (n === 'wheel' && Math.abs(e.deltaY) > Math.abs(e.deltaX)) return;   // gewoon verder scrollen op de pagina
      gekozen = null; bediend();
    }, { passive: true }));
    knop.addEventListener('click', () => { aan = !aan; stopSpoelen(); opEinde = false; rustTot = 0; regel(); });
    rij.addEventListener('scroll', () => { wacht ||= requestAnimationFrame(toon); }, { passive: true });
    addEventListener('resize', () => { if (innerWidth === breed) return; const i = dichtst(); stopSpoelen(); meet(); zet(plek[i]); x = rij.scrollLeft; });
    new IntersectionObserver(([e]) => { inBeeld = e.isIntersecting; regel(); }, { threshold: .15 }).observe(rij);
    meet(); $('.bladeren').hidden = false; toon(); regel();
  }
})();
