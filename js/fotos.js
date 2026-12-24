// Fotokijker van de desktopsite. De beelden zelf staan in beelden.js.
(() => {
  const kijker = document.querySelector('.kijker'), spoor = kijker.querySelector('.spoor'), titel = kijker.querySelector('h2'), teller = kijker.querySelector('.kijker-kop p');
  const vorige = kijker.querySelector('.vorige'), volgende = kijker.querySelector('.volgende');
  const rustig = matchMedia('(prefers-reduced-motion: reduce)');
  let hier = 0, aantal = 0;

  function open(reeks) {
    const [naam, beelden] = REEKSEN[reeks];
    titel.textContent = naam;
    aantal = beelden.length;
    spoor.replaceChildren(...beelden.map((b, i) => {
      const vak = document.createElement('div');
      let el;
      if (b.video) {
        el = Object.assign(document.createElement('video'), { src: `media/video/${b.video}.mp4`, poster: `media/video/${b.video}.webp`, controls: true, preload: 'none', playsInline: true });
        el.setAttribute('aria-label', b.tekst);
      } else {
        el = Object.assign(document.createElement('img'), { alt: b.tekst, decoding: 'async', loading: i < 2 ? 'eager' : 'lazy' });
        el.src = `media/foto/${b.naam}-${b.klein ? 640 : 1200}.webp`;
      }
      vak.append(el);
      return vak;
    }));
    kijker.showModal();
    spoor.scrollLeft = 0;
    toon(0);
    spoor.focus({ preventScroll: true });
  }
  function toon(i) {
    hier = i;
    teller.textContent = `${i + 1} van ${aantal}`;
    vorige.disabled = i === 0;
    volgende.disabled = i === aantal - 1;
    spoor.querySelectorAll('video').forEach(v => { if (v.parentElement !== spoor.children[i]) v.pause(); });
  }
  const ga = d => { const i = Math.min(aantal - 1, Math.max(0, hier + d)); spoor.scrollTo({ left: i * spoor.clientWidth, behavior: rustig.matches ? 'auto' : 'smooth' }); toon(i); };
  // pas bijwerken als het schuiven gestopt is, anders springt de teller even terug
  const gestopt = () => { const i = Math.round(spoor.scrollLeft / spoor.clientWidth); if (i !== hier) toon(i); };
  let wacht;
  if ('onscrollend' in window) spoor.addEventListener('scrollend', gestopt);
  else spoor.addEventListener('scroll', () => { clearTimeout(wacht); wacht = setTimeout(gestopt, 200); });
  addEventListener('resize', () => { if (kijker.open) spoor.scrollLeft = hier * spoor.clientWidth; });
  kijker.addEventListener('click', e => { const d = e.target.closest('[data-doe]')?.dataset.doe; if (d === 'sluit') kijker.close(); else if (d) ga(d === 'volgende' ? 1 : -1); });
  kijker.addEventListener('keydown', e => { if (e.target.tagName === 'VIDEO') return; if (e.key === 'ArrowRight') { e.preventDefault(); ga(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); ga(-1); } });
  kijker.addEventListener('close', () => spoor.replaceChildren());
  document.querySelectorAll('[data-album]').forEach(a => a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open(a.dataset.album); }));
})();
