"""
Writes maas-metre/assets/data/rates.json: what the Maaş Metre web tools
(maas-metre/hesapla, maas-metre/zam-endeksi) calculate with.

Monthly averages from the central bank's EVDS: dollar, euro, gram gold (from
mid-2018) and TÜİK's consumer price index, from January 2005. The same series
the app reads. The browser can't ask EVDS itself: it needs a key and refuses
other sites.

The file is only rewritten when a figure changed. A reply that is short or
would drop figures the file already has stops the script, so a bad day at EVDS
leaves the last good file in place.

Usage: EVDS_API_KEY=... python3 .github/scripts/maas-metre-rates.py
"""
import json
import os
import sys
import urllib.request
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

FILE = Path(__file__).resolve().parents[2] / 'maas-metre/assets/data/rates.json'
# name, EVDS series, divisor, decimals. Gold is quoted per kilogram.
SERIES = [
    ('usd', 'TP.DK.USD.S.YTL', 1, 4),
    ('eur', 'TP.DK.EUR.S.YTL', 1, 4),
    ('gold', 'TP.ALTINPIYASA.KAP02', 1000, 2),
    ('cpi', 'TP.TUKFIY2025.GENEL', 1, 4),
]
FIRST_YEAR = 2005


def fetch(key, today):
    series = '-'.join(code for _, code, _, _ in SERIES)
    averages = '-'.join('avg' for _ in SERIES)
    url = (f'https://evds3.tcmb.gov.tr/igmevdsms-dis/series={series}'
           f'&startDate=01-01-{FIRST_YEAR}&endDate={today:%d-%m-%Y}&type=json'
           f'&frequency=5&aggregationTypes={averages}')
    request = urllib.request.Request(url, headers={'key': key, 'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(request, timeout=60) as reply:
        return json.load(reply)['items']


def build(items):
    out = {'months': [], **{name: [] for name, *_ in SERIES}}
    for item in items:
        year, month = item['Tarih'].split('-')
        out['months'].append(f'{year}-{int(month):02d}')
        for name, code, divisor, decimals in SERIES:
            raw = item.get(code.replace('.', '_'))
            value = float(raw) / divisor if raw not in (None, '', 'ND') else 0
            out[name].append(round(value, decimals) if value > 0 else None)
    return out


def check(new, old):
    months = new['months']
    if not months or months[0] != f'{FIRST_YEAR}-01':
        sys.exit('EVDS did not return the whole range')
    for i, month in enumerate(months):
        if month != f'{FIRST_YEAR + i // 12}-{i % 12 + 1:02d}':
            sys.exit(f'A month is missing before {month}')
    for name, *_ in SERIES:
        if old:
            had = sum(v is not None for v in old[name])
            has = sum(v is not None for v in new[name])
            if has < had:
                sys.exit(f'{name}: {has} figures, the file has {had}')


def main():
    key = os.environ.get('EVDS_API_KEY')
    if not key:
        sys.exit('EVDS_API_KEY is not set')
    # Turkey's date: the runner's clock is UTC.
    today = datetime.now(timezone(timedelta(hours=3))).date()
    new = build(fetch(key, today))
    old = json.loads(FILE.read_text()) if FILE.exists() else None
    check(new, old)
    if old and all(new[k] == old[k] for k in new):
        print('No new figures')
        return
    FILE.write_text(json.dumps({'updated': today.isoformat(), **new}, separators=(',', ':')) + '\n')
    print(f'Written: {new["months"][-1]}')


if __name__ == '__main__':
    main()
