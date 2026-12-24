// Prijs berekenen en de aanvraag klaarzetten als e-mail. De site bewaart of verstuurt zelf niets.
(() => {
  const NAAR = 'segersmarc7@gmail.com', KOPIE = 'marc.geerts3@telenet.be';
  const PRIJS = { '2-nee': 600, '2-ja': 350, '1-nee': 400, '1-ja': 300 };
  const form = document.getElementById('aanvraag'), prijs = document.getElementById('prijs'), klaar = form.querySelector('.klaar');
  const waarde = n => (form.elements[n].value || '').trim();
  const keuze = () => ({ bedrag: PRIJS[`${waarde('duur')}-${waarde('pa')}`], tekst: `${waarde('duur') === '2' ? '2 uur met pauze' : '1 uur'}, met ${waarde('pa') === 'nee' ? 'onze eigen geluidsinstallatie' : 'jouw geluidsinstallatie'}` });
  const reken = () => { const k = keuze(); prijs.querySelector('strong').textContent = `€\u00a0${k.bedrag}`; prijs.querySelector('span').textContent = k.tekst; };
  form.querySelectorAll('[type=radio]').forEach(r => r.addEventListener('change', reken));
  reken();
  addEventListener('pageshow', reken);   // de browser kan een eerdere keuze terugzetten

  const d = new Date();
  form.elements.datum.min = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const FOUT = { naam: 'Vul je naam in.', email: 'Vul een e-mailadres in, zoals jan@voorbeeld.be.', datum: 'Kies een datum vanaf vandaag.', plaats: 'Vul in waar het feest is.' };
  const keur = n => {
    const el = form.elements[n], fout = !el.checkValidity() || (el.required && !el.value.trim());
    document.getElementById(`${n}-fout`).textContent = fout ? FOUT[n] : '';
    fout ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid');
    return !fout;
  };
  Object.keys(FOUT).forEach(n => form.elements[n].addEventListener('input', () => { if (form.elements[n].hasAttribute('aria-invalid')) keur(n); }));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const mis = Object.keys(FOUT).filter(n => !keur(n));
    if (mis.length) return form.querySelector('[aria-invalid]').focus();   // het bovenste foute veld
    const k = keuze(), datum = new Date(waarde('datum') + 'T12:00').toLocaleDateString('nl-BE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const tekst = ['Dag Marc,', '', 'Graag zou ik Simply We boeken.', '', `Datum: ${datum}`, `Plaats: ${waarde('plaats')}`, !!waarde('feest') && `Feest: ${waarde('feest')}`,
      `Optreden: ${waarde('duur') === '2' ? '2 uur met pauze' : '1 uur'}`, `Geluidsinstallatie: ${waarde('pa') === 'nee' ? 'door de band' : 'is er al'}`, `Prijs volgens de website: € ${k.bedrag}`,
      waarde('bericht') && `\n${waarde('bericht')}`, '', waarde('naam'), waarde('email'), waarde('telefoon')].filter(r => r !== false && r !== undefined).filter((r, i, a) => r !== '' || a[i - 1] !== '').join('\n').trim();
    klaar.hidden = false;
    klaar.querySelector('pre').textContent = tekst;
    form.dispatchEvent(new Event('klaar'));   // de gsm-versie toont dan het laatste scherm
    klaar.focus();
    location.href = `mailto:${NAAR}?cc=${KOPIE}&subject=${encodeURIComponent(`Aanvraag Simply We, ${datum}`)}&body=${encodeURIComponent(tekst.replace(/\n/g, '\r\n'))}`;
  });
  klaar.querySelector('button').addEventListener('click', async () => {
    const status = klaar.querySelector('[role=status]'), pre = klaar.querySelector('pre');
    try { await navigator.clipboard.writeText(pre.textContent); status.textContent = 'Gekopieerd'; }
    catch { getSelection().selectAllChildren(pre); status.textContent = matchMedia('(pointer: coarse)').matches ? 'Tik op de geselecteerde tekst en kies Kopieer' : 'Druk op Ctrl+C om te kopiëren'; }
  });
})();
