// Gsm's krijgen hun eigen pagina's in de map gsm/, grotere schermen de gewone site. data-anders op <html> zegt waar de andere versie staat.
(() => {
  const wortel = document.documentElement, opGsm = /\/gsm\//.test(location.pathname);
  wortel.classList.add('js');
  const smal = matchMedia('(max-width: 40rem)');
  // een gekantelde gsm is breder, maar blijft een gsm; "desktopsite" in de browser doet alsof het scherm 980 breed is en blijft dus desktop
  const isGsm = () => smal.matches || (matchMedia('(pointer: coarse) and (max-width: 60rem)').matches && Math.min(screen.width, screen.height) <= 640);
  const PLEK = { optredens: 'live.html', band: 'band.html', geschiedenis: 'verhaal.html', repertoire: 'songs.html', boek: 'boek.html' };
  const wissel = () => {
    if (isGsm() === opGsm) return;
    let naar = wortel.dataset.anders;
    const hier = location.hash.slice(1);
    if (!opGsm && PLEK[hier]) naar = `gsm/${PLEK[hier]}`;
    else if (hier.startsWith('mijlpaal-')) naar = opGsm ? `../index.html#${hier}` : `gsm/verhaal.html#${hier}`;
    location.replace(naar);
  };
  wissel();
  // venster versmald of verbreed op de computer: meteen wisselen, behalve als er een aanvraag ingevuld wordt
  if (!/boek/.test(location.pathname)) smal.addEventListener('change', wissel);
})();
