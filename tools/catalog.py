"""Product master sheet <-> products.js

One spreadsheet drives the website (and later the Amazon / Flipkart bulk files).

  python tools/catalog.py export   # products.js  -> catalog/product_master.csv  (first time only)
  python tools/catalog.py build    # catalog/product_master.csv -> products.js, parts/*.html, sitemap.xml   (after every edit)

Exact repeats (same name, vehicle, part no. and brand) stay in the sheet but appear once on the website.

Edit catalog/product_master.csv in Excel and save it as "CSV UTF-8". Columns:
  id         keep as-is; new rows get the next free number (leave blank and build fills it)
  name       part name as customers know it
  category   car | tractor | farm | tyre | jcb | twowheeler | general
  vehicle    models it fits, e.g. "Splendor Plus, Passion Pro"  (the more filled, the better the vehicle finder)
  part_no    maker's part number (searchable)
  brand      e.g. Bosch, Uno Minda
  mrp        number only; shown on the site when filled, else "Price on request"
  stock      in | low | (blank)   -> blank shows "Ask availability"; only mark "in" if you are sure
  amazon_url / flipkart_url   product listing links; show Buy buttons on the card
  show       no = hide from website
"""
import csv
import datetime
import html
import json
import os
import re
import sys
from urllib.parse import quote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = os.path.join(ROOT, 'products.js')
CSV = os.path.join(ROOT, 'catalog', 'product_master.csv')
COLS = ['id', 'name', 'category', 'vehicle', 'part_no', 'brand', 'mrp', 'stock', 'amazon_url', 'flipkart_url', 'show']
CATS = {'car', 'tractor', 'farm', 'tyre', 'jcb', 'twowheeler', 'general'}
SITE_URL = 'https://resonance10.github.io/Chetan-Kumar-Motors-and-United-Automobile-Website/'
MIN_PARTS = 25  # a vehicle needs at least this many parts to get its own page
VER = '20261222'
DEC = json.JSONDecoder()
KEY_RE = re.compile(r'\s*([A-Za-z_]\w*)\s*:\s*')


def parse_obj(line):
    """Parse one `{key:"json value",...}` row safely (strings may contain ':' or ',')."""
    s = line.strip().rstrip(',')
    assert s[0] == '{' and s[-1] == '}', line
    i, obj = 1, {}
    while i < len(s) - 1:
        m = KEY_RE.match(s, i)
        key = m.group(1)
        val, i = DEC.raw_decode(s, m.end())
        obj[key] = val
        while i < len(s) and s[i] in ', ':
            i += 1
    return obj


def split_js():
    text = open(JS, encoding='utf-8').read()
    start = text.index('const products = [')
    end = text.index('\n];', start) + 3
    return text[:start], text[start:end], text[end:]


def read_js():
    _, arr, _ = split_js()
    return [parse_obj(l) for l in arr.splitlines() if l.strip().startswith('{id:')]


def export():
    rows = read_js()
    os.makedirs(os.path.dirname(CSV), exist_ok=True)
    if os.path.exists(CSV) and '--force' not in sys.argv:
        sys.exit('catalog/product_master.csv already exists. Use --force to overwrite it.')
    with open(CSV, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(COLS)
        for p in rows:
            w.writerow([p.get('id'), p.get('name', ''), p.get('cat', ''), p.get('vehicle', ''), p.get('partNo', ''),
                        p.get('brand', ''), p.get('mrp', ''), p.get('stock', ''), p.get('amazon', ''), p.get('flipkart', ''), ''])
    print('Exported %d products to %s' % (len(rows), CSV))


def dedupe(items):
    """Show exact repeats once. Keeps the first id, preferring a row with a real category over 'general'."""
    first, order = {}, []
    for p in items:
        key = tuple(' '.join(str(p.get(k, '')).lower().split()) for k in ('name', 'vehicle', 'brand', 'mrp', 'amazon', 'flipkart', 'stock'))
        if key not in first:
            first[key] = p
            order.append(key)
        elif first[key]['cat'] == 'general' and p['cat'] != 'general':
            first[key] = p
    return [first[k] for k in order]


PAGE = """<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8">
  <base href="../">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  <link rel="canonical" href="{url}">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{site}assets/og-image.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#0a0a0a">
  <link rel="icon" type="image/png" sizes="32x32" href="favicon.png">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
  <link rel="stylesheet" href="assets/parts.css?v={ver}">
  <link rel="stylesheet" href="assets/site.css?v={ver}">
  <script>if (localStorage.getItem('theme') === 'light') document.documentElement.className = 'light';</script>
</head>
<body class="parts-page">
<header class="pp-head"><a href="index.html"><img src="logo.png" alt="" width="60" height="36"> <span>Chetan Kumar Motors &amp; United Automobile</span></a></header>
<main>
{body}
</main>
<footer class="pp-foot">Chetan Kumar Motors &amp; United Automobile, Kuhi, Nagpur · Open Sun–Fri 8:30 AM – 8 PM, closed Saturday · <a href="index.html#contact">Contact</a></footer>
<script src="assets/site.js?v={ver}"></script>
</body>
</html>
"""
TYPES = [('twowheeler', '2-Wheelers'), ('car', 'Car / Jeep / Tempo'), ('tractor', 'Tractors'), ('jcb', 'JCB')]


def build_pages(items):
    """One plain page per vehicle, so Google can list e.g. 'Splendor spare parts in Kuhi'."""
    esc = html.escape
    text = open(os.path.join(ROOT, 'assets', 'models.js'), encoding='utf-8').read()
    models = json.loads(text[text.index('VEHICLE_MODELS = ') + 17:text.rindex(']') + 1])
    folder = os.path.join(ROOT, 'parts')
    os.makedirs(folder, exist_ok=True)
    pages, written = [], {'index.html'}
    for m in models:
        rx = re.compile(m['re'], re.I)
        hit = [p for p in items if (not m.get('cats') or p['cat'] in m['cats']) and rx.search(p['name'] + ' ' + p['vehicle'])]
        if len(hit) < MIN_PARTS:
            continue
        name = re.sub(r'\s*\(all\)', '', m['label'])
        slug = re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-') + '-parts.html'
        pages.append((m, name, slug, hit))

    def write(slug, title, desc, body):
        written.add(slug)
        with open(os.path.join(folder, slug), 'w', encoding='utf-8', newline='\n') as f:
            f.write(PAGE.format(title=esc(title), desc=esc(desc), url=SITE_URL + 'parts/' + slug, site=SITE_URL, ver=VER, body=body))

    for m, name, slug, hit in pages:
        div = 'ua' if m['type'] == 'twowheeler' else 'ck'
        rows = ''.join('<li>%s%s</li>\n' % (esc(' '.join(p['name'].split())), ' <small>%s</small>' % esc(p['vehicle']) if p['vehicle'] else '')
                       for p in sorted(hit, key=lambda p: p['name'].lower()))
        near = ' '.join('<a href="parts/%s">%s</a>' % (s, esc(n)) for o, n, s, _ in pages if o['type'] == m['type'] and s != slug)
        body = """<nav class="pp-crumb"><a href="index.html">Home</a> › <a href="parts/index.html">Parts by vehicle</a> › {n}</nav>
<h1>{n} spare parts in Kuhi, Nagpur</h1>
<p>{c} {n} parts in our list. Send us the part name or a photo and we will confirm fitment, availability and price on WhatsApp.</p>
<p class="pp-cta"><button type="button" class="btn-wa" onclick="Site.enquire({{vehicle: {v}, cat: '{d}'}})"><i class="fab fa-whatsapp"></i> Ask about a {n} part</button>
<a class="btn-ghost" href="products.html#model={q}"><i class="fas fa-magnifying-glass"></i> Search these parts</a></p>
<ul class="pp-list">
{r}</ul>
<h2>Other vehicles</h2>
<p class="pp-links">{near}</p>""".format(n=esc(name), c=len(hit), v=esc(json.dumps(name)), d=div, q=quote(m['label']), r=rows, near=near)
        write(slug, '%s Spare Parts in Kuhi, Nagpur | %s' % (name, 'United Automobile' if div == 'ua' else 'Chetan Kumar Motors'),
              '%d %s spare parts listed at our shop in Kuhi, Nagpur. Check fitment, availability and price on WhatsApp.' % (len(hit), name), body)
    body = '<nav class="pp-crumb"><a href="index.html">Home</a> › Parts by vehicle</nav>\n<h1>Spare parts by vehicle</h1>\n'
    for t, label in TYPES:
        links = ' '.join('<a href="parts/%s">%s (%d)</a>' % (s, esc(n), len(h)) for m, n, s, h in pages if m['type'] == t)
        if links:
            body += '<h2>%s</h2>\n<p class="pp-links">%s</p>\n' % (label, links)
    write('index.html', 'Spare Parts by Vehicle | Chetan Kumar Motors & United Automobile, Kuhi',
          'Find spare parts by vehicle: bikes, scooters, cars, jeeps, tractors and JCB. Kuhi, Nagpur.', body)
    for f in os.listdir(folder):  # remove pages of vehicles that no longer qualify
        if f not in written and f.endswith('-parts.html'):
            os.remove(os.path.join(folder, f))
    today = datetime.date.today().isoformat()
    urls = ['', 'products.html', 'parts/index.html'] + ['parts/' + s for _, _, s, _ in pages]
    with open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
                ''.join('  <url><loc>%s</loc><lastmod>%s</lastmod></url>\n' % (SITE_URL + u, today) for u in urls) + '</urlset>\n')
    print('Built %d vehicle pages in parts/ and sitemap.xml' % len(pages))


def build():
    with open(CSV, encoding='utf-8-sig', newline='') as f:
        rows = list(csv.DictReader(f))
    errors, used, out = [], set(), []
    for r in rows:
        if r.get('id', '').strip():
            try:
                used.add(int(r['id']))
            except ValueError:
                errors.append('Bad id %r for %r' % (r['id'], r.get('name')))
    nxt = max(used or {0}) + 1
    for n, r in enumerate(rows, start=2):
        name = (r.get('name') or '').strip()
        if not name:
            continue
        if (r.get('show') or '').strip().lower() in ('no', 'n', '0', 'hide'):
            continue
        cat = (r.get('category') or 'general').strip().lower()
        if cat not in CATS:
            errors.append('Row %d (%s): unknown category %r' % (n, name, cat))
            cat = 'general'
        if r.get('id', '').strip():
            pid = int(r['id'])
        else:
            pid, nxt = nxt, nxt + 1
        p = {'id': pid, 'name': name, 'cat': cat, 'vehicle': (r.get('vehicle') or '').strip()}
        extra = {'partNo': 'part_no', 'brand': 'brand', 'mrp': 'mrp', 'stock': 'stock', 'amazon': 'amazon_url', 'flipkart': 'flipkart_url'}
        for k, col in extra.items():
            v = (r.get(col) or '').strip()
            if v:
                p[k] = v.lower() if k == 'stock' else v
        if p.get('stock') and p['stock'] not in ('in', 'low'):
            errors.append('Row %d (%s): stock must be in / low / blank' % (n, name))
            p.pop('stock')
        if p.get('partNo'):  # make maker part numbers searchable on the site
            p['vehicle'] = (p['vehicle'] + ' · ' if p['vehicle'] else '') + 'Part no. ' + p['partNo']
        out.append(p)
    before = len(out)
    out = dedupe(out)
    def js(p):
        return '{' + ','.join('%s:%s' % (k, json.dumps(v, ensure_ascii=False)) for k, v in p.items() if k != 'partNo') + '}'
    head, _, tail = split_js()  # keep any helper code around the array
    with open(JS, 'w', encoding='utf-8', newline='\n') as f:
        f.write(head + 'const products = [\n  ' + ',\n  '.join(js(p) for p in out) + ',\n];' + tail)
    print('Built products.js with %d products (%d exact repeats hidden)' % (len(out), before - len(out)))
    build_pages(out)
    for e in errors:
        print('WARNING:', e)


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'export':
        export()
    elif cmd == 'build':
        build()
    else:
        print(__doc__)
