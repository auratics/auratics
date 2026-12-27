// The raise index: reads the medians and adds an entry. Both go through two
// database functions (supabase/schema.sql in the app's repository, section 5);
// the entries themselves can't be read by anyone. The key is the public one,
// made to be in a page.
import { parseAmount, yearlyInflation } from './hesap.js';
import { loadRates, monthName, number, percent, shiftMonth, thisMonth } from './ortak.js';

const API = 'https://bvyueqmnurpzlphjbmbc.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_P2W54VXsubUcN1DaeSLDRw_fQzlL5jP';
// Net minimum wage: 28.075,50 → 36.521,10 lira for 2027.
const MINIMUM_WAGE = { 2027: 30.08 };
const SECTORS = {
  software: 'Bilişim ve yazılım',
  finance: 'Finans ve bankacılık',
  education: 'Eğitim',
  health: 'Sağlık',
  public: 'Kamu',
  manufacturing: 'Üretim ve sanayi',
  retail: 'Perakende ve ticaret',
  construction: 'İnşaat ve gayrimenkul',
  logistics: 'Lojistik ve ulaşım',
  tourism: 'Turizm ve otelcilik',
  media: 'Medya, reklam ve iletişim',
  legal: 'Hukuk',
  energy: 'Enerji',
  telecom: 'Telekomünikasyon',
  consulting: 'Danışmanlık',
  agriculture: 'Tarım ve gıda',
  other: 'Diğer',
};

const $ = (id) => document.getElementById(id);
// December's raises are for the year about to start, as in the database.
const YEAR = Number(shiftMonth(thisMonth(), 1).slice(0, 4));
const GIVEN = `maasmetre.zam-${YEAR}`;
for (const el of document.querySelectorAll('[data-year]')) el.textContent = YEAR;

async function call(name, body) {
  const reply = await fetch(API + name, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await reply.text();
  if (!reply.ok) throw new Error(text);
  return text ? JSON.parse(text) : null;
}

const el = (tag, className, textContent = '') => Object.assign(document.createElement(tag), { className, textContent });
let inflation = null;

function draw(index) {
  $('sayi').textContent = number(index.entries);
  const enough = index.median != null;
  $('ortanca').textContent = enough ? percent(index.median) : '–';
  $('ortanca-not').textContent = enough
    ? 'Kayıtların yarısı bunun altında, yarısı üstünde.'
    : `İlk ${index.min_entries} kayıttan sonra görünür.`;

  const ready = index.sectors.filter((s) => s.median != null).sort((a, b) => b.median - a.median);
  const waiting = index.sectors.filter((s) => s.median == null);
  const most = Math.max(40, ...ready.map((s) => s.median), inflation?.percent ?? 0) * 1.05;
  $('cubuklar').replaceChildren(
    ...ready.map((s) => {
      const li = el('li', 'bar');
      const plot = el('div', 'bar-plot');
      const fill = el('i', 'bar-fill');
      fill.style.width = `${(s.median / most) * 100}%`;
      plot.append(fill);
      if (inflation) {
        const mark = el('i', 'bar-mark');
        mark.style.left = `${(inflation.percent / most) * 100}%`;
        plot.append(mark);
      }
      li.append(el('span', 'bar-name', SECTORS[s.sector]), el('b', 'bar-value', percent(s.median)), plot, el('span', 'bar-count', `${number(s.entries)} kayıt`));
      return li;
    }),
  );
  $('cizgi').hidden = !(ready.length && inflation);
  $('bekleyen').textContent = waiting.length
    ? `Ortancası için kayıt bekleyenler: ${waiting.map((s) => `${SECTORS[s.sector]} (${s.entries}/${index.min_entries})`).join(', ')}.`
    : '';
  $('bos').hidden = index.sectors.length > 0;
}

async function refresh() {
  try {
    draw(await call('raise_index', { p_year: YEAR }));
    $('hata').textContent = '';
  } catch {
    $('hata').textContent = 'Endeks şu an yüklenemedi. Biraz sonra tekrar dene.';
  }
}

const form = $('form-endeks');
const list = $('sektor');
for (const [key, label] of Object.entries(SECTORS)) list.add(new Option(label, key));

function thank() {
  form.hidden = true;
  $('tesekkur').hidden = false;
}
try {
  if (localStorage.getItem(GIVEN)) thank();
  const carried = sessionStorage.getItem('zam');
  if (carried) $('oran').value = number(Number(carried), 1, 0);
} catch {}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const said = form.querySelector('[data-error]');
  said.textContent = '';
  const got = parseAmount($('oran').value);
  if (!list.value) return void (said.textContent = 'Sektörünü seç.');
  if (got === null || got > 200) return void (said.textContent = 'Zam oranını 0 ile 200 arasında yaz. Örnek: 32,5');
  const button = form.querySelector('button');
  button.disabled = true;
  try {
    await call('submit_raise', { p_sector: list.value, p_percent: got });
    try {
      localStorage.setItem(GIVEN, '1');
      sessionStorage.removeItem('zam');
    } catch {}
    thank();
    await refresh();
  } catch (error) {
    said.textContent = String(error.message).includes('too_many')
      ? 'Bugün bu bağlantıdan çok fazla kayıt geldi. Yarın tekrar dene.'
      : 'Kaydedilemedi. İnternetini kontrol edip tekrar dene.';
  }
  button.disabled = false;
});

try {
  inflation = yearlyInflation(await loadRates());
} catch {}
if (inflation) {
  $('enflasyon').textContent = percent(inflation.percent, 2);
  $('enflasyon-ad').textContent = `Yıllık enflasyon (${monthName(inflation.month)})`;
  $('cizgi-deger').textContent = percent(inflation.percent, 2);
}
if (MINIMUM_WAGE[YEAR]) {
  $('asgari').textContent = percent(MINIMUM_WAGE[YEAR], 2);
  $('asgari').closest('div').hidden = false;
}
await refresh();
