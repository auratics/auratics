// Shared by the web tools: numbers and months in Turkish, the rates file, and
// the card a result is shared as.
import { shiftMonth } from './hesap.js';

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export const number = (value, decimals = 0, atLeast = decimals) =>
  new Intl.NumberFormat('tr-TR', { minimumFractionDigits: atLeast, maximumFractionDigits: decimals }).format(value);
export const percent = (value, decimals = 1) => `%${number(Math.abs(value), decimals, 0)}`;
export const lira = (value) => `₺${number(Math.round(value))}`;
export const monthName = (month) => `${MONTHS[Number(month.slice(5)) - 1]} ${month.slice(0, 4)}`;

/** This month in Turkey, whatever the visitor's clock is set to. */
export const thisMonth = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit' })
    .format(new Date())
    .slice(0, 7);

export async function loadRates() {
  const reply = await fetch('../assets/data/rates.json', { cache: 'no-cache' });
  if (!reply.ok) throw new Error(`rates.json: ${reply.status}`);
  return reply.json();
}

/** Fills a month and a year list, newest year first, and sets a month. */
export function monthPicker(box, first, last, value) {
  const [monthList, yearList] = box.querySelectorAll('select');
  MONTHS.forEach((name, i) => monthList.add(new Option(name, String(i + 1).padStart(2, '0'))));
  for (let y = Number(last.slice(0, 4)); y >= Number(first.slice(0, 4)); y -= 1) yearList.add(new Option(y, y));
  yearList.value = value.slice(0, 4);
  monthList.value = value.slice(5);
  return () => `${yearList.value}-${monthList.value}`;
}

export { shiftMonth };

/**
 * The result as a 1080×1350 picture: percentages and dates, never an amount.
 * `lines` are { label, value, tone }.
 */
async function card({ kicker, title, verdict, tone, lines, address }) {
  await Promise.all(['800 90px Headline', '600 34px "DM Sans"', '700 34px "DM Sans"'].map((f) => document.fonts.load(f, 'ĞİŞğış₺%')));
  const COLOR = { gain: '#a5cf86', loss: '#ee8463' };
  const canvas = Object.assign(document.createElement('canvas'), { width: 1080, height: 1350 });
  const c = canvas.getContext('2d');
  c.fillStyle = '#15110d';
  c.fillRect(0, 0, 1080, 1350);
  const glow = c.createRadialGradient(900, 80, 0, 900, 80, 800);
  glow.addColorStop(0, 'rgba(233,182,76,.2)');
  glow.addColorStop(1, 'rgba(233,182,76,0)');
  c.fillStyle = glow;
  c.fillRect(0, 0, 1080, 1350);

  const X = 84;
  const WIDTH = 1080 - 2 * X;
  let y = 130;
  c.fillStyle = '#f5ead8';
  c.font = '800 52px Headline';
  c.fillText('MAAŞ METRE', X, y);
  c.fillStyle = '#e9b64c';
  c.fillRect(X, y + 32, WIDTH, 4);
  y += 120;
  c.font = '700 30px "DM Sans"';
  c.fillText(kicker.toLocaleUpperCase('tr'), X, y);
  y += 30;

  const headline = (text, color) => {
    c.font = '800 96px Headline';
    c.fillStyle = color;
    let line = '';
    for (const word of text.toLocaleUpperCase('tr').split(' ')) {
      const longer = line ? `${line} ${word}` : word;
      if (line && c.measureText(longer).width > WIDTH) {
        y += 104;
        c.fillText(line, X, y);
        line = word;
      } else line = longer;
    }
    y += 104;
    c.fillText(line, X, y);
  };
  headline(title, '#f5ead8');
  headline(verdict, COLOR[tone] ?? '#e9b64c');
  y += 60;

  for (const { label, value, tone: lineTone } of lines) {
    c.strokeStyle = '#3a2e23';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(X, y);
    c.lineTo(X + WIDTH, y);
    c.stroke();
    y += 66;
    c.font = '600 36px "DM Sans"';
    c.fillStyle = '#b9a88f';
    c.fillText(label, X, y);
    c.font = '700 38px "DM Sans"';
    c.fillStyle = COLOR[lineTone] ?? '#f5ead8';
    c.textAlign = 'right';
    c.fillText(value, X + WIDTH, y);
    c.textAlign = 'left';
    y += 34;
  }
  c.font = '600 32px "DM Sans"';
  c.fillStyle = '#e9b64c';
  c.fillText(address, X, 1350 - 76);
  return new Promise((done) => canvas.toBlob(done, 'image/png'));
}

/** Shares the card, or saves it where the browser can't share pictures. */
export async function shareCard(result, note) {
  const blob = await card(result);
  const file = new File([blob], 'maas-metre.png', { type: 'image/png' });
  const touch = matchMedia('(pointer: coarse)').matches;
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: `https://${result.address}` });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: file.name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  note.textContent = 'Görsel indirildi.';
}
