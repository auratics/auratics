// The two questions on the page. Everything is worked out here in the
// browser; what is typed goes nowhere.
import { factors, parseAmount, realChange } from './hesap.js';
import { lira, loadRates, monthName, monthPicker, number, percent, shareCard, shiftMonth, thisMonth } from './ortak.js';

const $ = (id) => document.getElementById(id);
const NAMES = { cpi: 'Fiyatlar (TÜFE)', usd: 'Dolar', eur: 'Euro', gold: 'Gram altın' };
const ADDRESS = 'auratics.app/maas-metre/hesapla';
const FIRST = '2005-01';

// Tabs: the question can be linked to (#zam).
const tabs = [...document.querySelectorAll('[role="tab"]')];
function open(name, focus) {
  for (const tab of tabs) {
    const on = tab.dataset.tab === name;
    tab.setAttribute('aria-selected', on);
    tab.tabIndex = on ? 0 : -1;
    $(tab.getAttribute('aria-controls')).hidden = !on;
    if (on && focus) tab.focus();
  }
}
for (const tab of tabs) {
  tab.addEventListener('click', () => {
    open(tab.dataset.tab);
    history.replaceState(null, '', `#${tab.dataset.tab}`);
  });
  tab.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    open(tabs.find((other) => other !== tab).dataset.tab, true);
  });
}
const fromHash = () => open(location.hash === '#zam' ? 'zam' : 'ilk-maas');
addEventListener('hashchange', fromHash);
fromHash();

const tone = (value) => (Math.abs(value) < 0.05 ? '' : value > 0 ? 'gain' : 'loss');

/** One line of the result list. */
function row(label, detail, value, className = '') {
  const li = document.createElement('li');
  const name = document.createElement('div');
  name.append(Object.assign(document.createElement('strong'), { textContent: label }));
  name.append(Object.assign(document.createElement('span'), { textContent: detail }));
  li.append(name, Object.assign(document.createElement('b'), { textContent: value, className }));
  return li;
}

function fail(form, message) {
  form.querySelector('[data-error]').textContent = message;
}

/** Shows a result and arms its share button. */
function show(box, { kicker, title, verdict, resultTone, summary, rows, note, card }) {
  box.querySelector('[data-kicker]').textContent = kicker;
  const heading = box.querySelector('h2');
  heading.textContent = `${title} `;
  heading.append(Object.assign(document.createElement('em'), { textContent: verdict, className: resultTone }));
  box.querySelector('[data-summary]').textContent = summary;
  box.querySelector('[data-rows]').replaceChildren(...rows);
  box.querySelector('[data-note]').textContent = note;
  const share = box.querySelector('[data-share]');
  const said = box.querySelector('[data-share-note]');
  said.textContent = '';
  share.hidden = !card;
  share.onclick = async () => {
    share.disabled = true;
    try {
      await shareCard(card, said);
    } catch {
      said.textContent = 'Görsel hazırlanamadı.';
    }
    share.disabled = false;
  };
  box.hidden = false;
  box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
}

const basis = (found) => {
  const rates = found.usd ? `, kurlar ${monthName(found.usd.through)} ortalamasıyla` : '';
  const gold = found.gold ? '' : " Gram altın verisi Temmuz 2018'de başladığı için altın yok.";
  return `Enflasyon ${monthName(found.cpi.through)} TÜFE verisiyle${rates} hesaplandı.${gold}`;
};

let rates;
try {
  rates = await loadRates();
} catch {
  for (const form of document.querySelectorAll('form')) {
    fail(form, 'Kurlar yüklenemedi. Sayfayı yenileyip tekrar dene.');
    form.querySelector('button[type="submit"]').disabled = true;
  }
}
if (rates) {
  const now = thisMonth();

  // --- What is my first salary today? ------------------------------------
  const first = $('form-ilk');
  const startOf = monthPicker($('ilk-ay'), FIRST, now, `${Number(now.slice(0, 4)) - 5}-01`);
  first.addEventListener('submit', (event) => {
    event.preventDefault();
    fail(first, '');
    const amount = parseAmount($('ilk-tutar').value);
    const today = $('bugun-tutar').value.trim() ? parseAmount($('bugun-tutar').value) : undefined;
    const from = startOf();
    if (!amount) return fail(first, 'İlk maaşını rakamla yaz. Örnek: 8.500');
    if (today === null || today === 0) return fail(first, 'Bugünkü maaşını rakamla yaz ya da boş bırak.');
    if (from >= now) return fail(first, 'Başladığın ay geçmişte olmalı.');

    const found = factors(rates, from, now);
    if (!found.cpi) return fail(first, "Enflasyon verisi Şubat 2005'ten başlıyor. Daha geç bir ay seç.");
    const lead = found.cpi;
    const against = today && realChange((today / amount - 1) * 100, lead.factor);
    const entries = Object.entries(found);
    const change = (factor) => realChange((today / amount - 1) * 100, factor);
    const word = (value) => (tone(value) ? `${percent(value)} ${value > 0 ? 'arttı' : 'eridi'}` : 'Aynı kaldı');

    show($('sonuc-ilk'), {
      kicker: `${monthName(from)} – ${monthName(now)}`,
      title: today ? 'Maaşının alım gücü' : 'İlk maaşın bugün',
      verdict: today ? word(against).toLocaleLowerCase('tr') : `${lira(amount * lead.factor)} eder`,
      resultTone: today ? tone(against) : '',
      summary: `${monthName(from)} tarihindeki ${lira(amount)}, bugün aynı şeyleri almak için ${lira(amount * lead.factor)} olmalı. Aşağıda aynı hesabın dolar, euro ve altınla hali var.`,
      rows: entries.map(([name, { factor }]) =>
        today
          ? row(NAMES[name], `Başa baş: ${lira(amount * factor)}`, word(change(factor)), tone(change(factor)))
          : row(NAMES[name], `${number(factor, 1, 0)} katına çıktı`, lira(amount * factor)),
      ),
      note: basis(found),
      card: today
        ? {
            kicker: `${monthName(from)} – bugün`,
            title: 'İlk maaşımdan bu yana alım gücüm',
            verdict: word(against),
            tone: tone(against),
            lines: entries
              .filter(([name]) => name !== 'cpi')
              .map(([name, { factor }]) => ({ label: `${NAMES[name]} karşısında`, value: word(change(factor)), tone: tone(change(factor)) })),
            address: ADDRESS,
          }
        : {
            kicker: `${monthName(from)} – bugün`,
            title: 'İlk maaşımın alım gücü için bugün',
            verdict: `${number(lead.factor, 1, 0)} katı gerekiyor`,
            lines: entries
              .filter(([name]) => name !== 'cpi')
              .map(([name, { factor }]) => ({ label: `${NAMES[name]} karşılığı için`, value: `${number(factor, 1, 0)} katı` })),
            address: ADDRESS,
          },
    });
  });

  // --- Did my raise beat inflation? --------------------------------------
  const raise = $('form-zam');
  const next = shiftMonth(now, 1);
  const newYear = now.endsWith('-12') ? next : `${now.slice(0, 4)}-01`;
  const sinceOf = monthPicker($('eski-ay'), FIRST, now, shiftMonth(newYear, -12));
  const raiseOf = monthPicker($('zam-ay'), FIRST, next, newYear);
  const byAmount = () => raise.elements.tur.value === 'tutar';
  const swap = () => {
    $('alan-yuzde').hidden = byAmount();
    $('alan-tutar').hidden = !byAmount();
  };
  raise.addEventListener('change', swap);
  swap();

  raise.addEventListener('submit', (event) => {
    event.preventDefault();
    fail(raise, '');
    let got;
    let before;
    if (byAmount()) {
      before = parseAmount($('eski-tutar').value);
      const after = parseAmount($('yeni-tutar').value);
      if (!before || !after) return fail(raise, 'Eski ve yeni maaşını rakamla yaz. Örnek: 45.000');
      got = (after / before - 1) * 100;
    } else {
      got = parseAmount($('zam-yuzde').value);
      if (got === null || got > 1000) return fail(raise, 'Zam oranını rakamla yaz. Örnek: 32,5');
    }
    const from = sinceOf();
    const to = raiseOf();
    if (from >= to) return fail(raise, 'Zam, eski maaşının başladığı aydan sonra olmalı.');
    if (to > next) return fail(raise, `En geç ${monthName(next)} için hesaplayabiliriz.`);

    const found = factors(rates, from, to);
    if (!found.cpi) return fail(raise, 'Bu aralık için enflasyon verisi yok. Daha geç bir ay seç.');
    const need = (found.cpi.factor - 1) * 100;
    const left = realChange(got, found.cpi.factor);
    const t = tone(left);
    const verdict = t === 'gain' ? 'enflasyonu geçti' : t === 'loss' ? 'enflasyonun altında kaldı' : 'enflasyonla aynı';
    const gap = (factor) => {
      const value = realChange(got, factor);
      return tone(value) ? `${percent(value)} ${value > 0 ? 'önünde' : 'gerisinde'}` : 'Başa baş';
    };
    const entries = Object.entries(found);

    show($('sonuc-zam'), {
      kicker: `${monthName(from)} – ${monthName(to)}`,
      title: `${got < 0 ? '-' : ''}${percent(got)} zammın`,
      verdict,
      resultTone: t,
      summary:
        t === 'loss'
          ? `Alım gücünü korumak için en az ${percent(need)} gerekiyordu${before ? `, yani ${lira(before * found.cpi.factor)}` : ''}. Zamdan sonra bile maaşınla eskisinden ${percent(left)} daha az şey alıyorsun.`
          : t === 'gain'
            ? `Fiyatlar bu sürede ${percent(need)} arttı. Zamdan sonra maaşınla eskisinden ${percent(left)} daha fazla şey alıyorsun.`
            : `Fiyatlar bu sürede ${percent(need)} arttı. Alım gücün aynı kaldı.`,
      rows: entries.map(([name, { factor }]) =>
        row(NAMES[name], `${percent((factor - 1) * 100)} ${factor >= 1 ? 'arttı' : 'düştü'}`, gap(factor), tone(realChange(got, factor))),
      ),
      note: basis(found),
      card: {
        kicker: `${monthName(from)} – ${monthName(to)}`,
        title: `${got < 0 ? '-' : ''}${percent(got)} zammım`,
        verdict,
        tone: t,
        lines: [
          { label: 'Aynı sürede enflasyon', value: percent(need) },
          ...entries.map(([name, { factor }]) => ({
            label: name === 'cpi' ? 'Alım gücüm' : `${NAMES[name]} karşısında`,
            value: name === 'cpi' ? (t ? `${percent(left)} ${left > 0 ? 'arttı' : 'eridi'}` : 'Aynı kaldı') : gap(factor),
            tone: tone(realChange(got, factor)),
          })),
        ],
        address: ADDRESS,
      },
    });
    // The index takes this raise with it, in this browser only. Only one that
    // belongs to the index's year.
    const forIndex = got >= 0 && got <= 200 && to.slice(0, 4) === next.slice(0, 4);
    $('endekse').hidden = !forIndex;
    try {
      if (forIndex) sessionStorage.setItem('zam', String(Math.round(got * 10) / 10));
    } catch {}
  });
}
