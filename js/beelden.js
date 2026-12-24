// De beelden per optreden, voor desktop en gsm. Een nieuw beeld toevoegen? Zet het in media/foto en voeg hier een regel toe.
// staand = hoger dan breed (vult het gsm-scherm), klein = bestaat enkel in 640 breed. Voer daarna tools/gsm.py uit.
(() => {
  const staand = { staand: true }, klein = { klein: true };
  const F = (naam, tekst, extra) => ({ naam, tekst, ...extra }), V = (video, tekst) => ({ video, tekst });
  window.REEKSEN = {
    park: ['Feest in het Park, 16 juli 2025', [F('park-1', 'De band op het grote podium'), F('park-3', 'Cindy zingt', staand), F('park-4', 'Sam en Pips op gitaar'), F('park-2', 'De band en het publiek vooraan'), F('park-5', 'Pips met zijn groene gitaar'), F('park-7', 'Sam op keyboard', staand), F('park-6', 'Pascal op bas', staand), F('park-8', 'De band gezien vanuit het publiek')]],
    bar: ['Bar Giesbargen, 15 november 2025', [F('bar-1', 'Pips en Marc op gitaar'), F('bar-5', 'Sam zingt en speelt gitaar', klein), F('bar-4', 'Cindy zingt', klein), F('bar-2', 'Sam op keyboard, Pips op gitaar'), F('bar-3', 'Sam en Cindy vanop de zijkant')]],
    stad: ['Stadsfeesten Geraardsbergen, 19 september 2026', [F('stad-1', 'De Grote Straat van achter het drumstel'), F('stad-2', 'De band speelt op straat')]],
    laureins: ["Poppe's Fly In, Sint-Laureins, 14 augustus 2026", [F('laureins-1', 'De band voor het scherm met het logo'), V('laureins', 'Fragment van het optreden'), F('laureins-3', 'Cindy en Elke vooraan'), F('laureins-2', 'Cindy en Elke zingen samen')]],
    deftinge: ['Zoete Smoelenfeesten, Deftinge, 13 september 2026', [F('deftinge-1', 'De band onder paars en geel licht'), V('deftinge', 'Fragment van het optreden'), F('deftinge-2', 'Elke zingt'), F('deftinge-3', 'De band onder blauw licht'), F('deftinge-4', 'Elke, Sam en Pascal'), F('deftinge-5', 'Het podium in de tent')]]
  };
})();
