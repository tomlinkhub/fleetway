import json, re, os, shutil, html, base64
B = 'https://fleetwaytampabay.com'
PHONE = '727-519-5955'
d = json.load(open('inventory.json'))
V = d if isinstance(d, list) else d['vehicles']
try: DESC = json.load(open('descriptions.json'))
except Exception: DESC = {}
def tc(s):
    out = []
    for w in str(s or '').split(' '):
        if re.search(r'[0-9]', w) or w in ('SUV', 'NV', 'RAM', 'GMC', 'PTO') or re.match(r'^[0-9]+FT$', w): out.append(w)
        else: out.append(w[:1].upper() + w[1:].lower())
    return ' '.join(out)
def slug(v):
    return re.sub(r'[^a-z0-9]+', '-', ('%s %s %s %s' % (v.get('year'), v.get('make'), v.get('model'), v.get('trim') or '')).lower()).strip('-')
def e(s): return html.escape(str(s), quote=True)
def money(n): return '${:,}'.format(int(n))
tpl = open('vehicle.html').read()
shutil.rmtree('trucks', ignore_errors=True)
os.makedirs('trucks')
n = 0
for v in V:
    stock = str(v['stock']); soon = bool(v.get('soon'))
    name = '%s %s %s%s' % (v.get('year'), tc(v.get('make')), tc(v.get('model')), (' ' + tc(v['trim'])) if v.get('trim') else '')
    url = '%s/trucks/%s-%s' % (B, stock, slug(v))
    miles = int(v.get('miles') or 0)
    pics = [p for p in str(v.get('photos') or '').split(',') if p]
    img = '%s/images/%s-%s.jpg' % (B, stock, pics[0]) if pics else B + '/images/og-share.jpg'
    title = '%s for Sale in Largo, FL | Fleet Way' % name
    bits = [name + ' for sale in Largo, FL.']
    if miles: bits.append('{:,} miles.'.format(miles))
    if v.get('config'): bits.append(tc(v['config']) + '.')
    if v.get('price') and not soon: bits.append('Priced at %s.' % money(v['price']))
    if soon: bits.append('Coming soon.')
    bits.append('Stock #%s. Fleet Way, same team as Autos By Tom. Call or text %s.' % (stock, PHONE))
    desc = ' '.join(bits)
    specs = [('Year', v.get('year')), ('Make', tc(v.get('make'))), ('Model', tc(v.get('model'))), ('Trim', tc(v.get('trim'))), ('Type', tc(v.get('type'))), ('Body / Config', tc(v.get('config'))), ('Mileage', '{:,} miles'.format(miles) if miles else ''), ('Engine', v.get('engine')), ('Transmission', tc(v.get('trans'))), ('Drive', v.get('drive')), ('Fuel', tc(v.get('fuel'))), ('Exterior', tc(v.get('color'))), ('Interior', tc(v.get('interior'))), ('VIN', v.get('vin')), ('Stock #', stock)]
    specs = [s for s in specs if s[1]]
    dtxt = ''
    if DESC.get(stock):
        try:
            t = base64.b64decode(DESC[stock]).decode('utf-8', 'ignore').replace('\r', '').split('\n')
            t = [l.strip() for l in t if l.strip()]
            if t and t[0].startswith(str(v.get('year'))): t = t[1:]
            dtxt = ''.join('<p>%s</p>' % e(re.sub(r'^[-*•]\s*', '', l)) for l in t[:14])
        except Exception: pass
    body = '<div class="static-v"><h1>%s</h1><p>%s</p>%s<ul>%s</ul>%s<h2>Specs</h2><dl>%s</dl><p><a href="tel:+17275195955">Call %s</a> or <a href="inventory">see all inventory</a>.</p></div>' % (
        e(name), e('Stock #' + stock + (' | Coming soon' if soon else (' | ' + money(v['price']) if v.get('price') else ''))), '', ''.join('<li><img src="images/%s-%s.jpg" alt="%s photo %d" width="400" height="300" loading="lazy"></li>' % (stock, p, e(name), i + 1) for i, p in enumerate(pics[:8])), dtxt,
        ''.join('<dt>%s</dt><dd>%s</dd>' % (e(k), e(x)) for k, x in specs), PHONE)
    ld = {'@context': 'https://schema.org', '@type': 'Vehicle', 'name': name, 'url': url, 'image': img, 'modelDate': str(v.get('year')), 'brand': tc(v.get('make'))}
    if v.get('vin') and len(str(v['vin'])) == 17: ld['vehicleIdentificationNumber'] = v['vin']
    if miles: ld['mileageFromOdometer'] = {'@type': 'QuantitativeValue', 'value': miles, 'unitCode': 'SMI'}
    if v.get('price') and not soon: ld['offers'] = {'@type': 'Offer', 'price': v['price'], 'priceCurrency': 'USD', 'availability': 'https://schema.org/InStock', 'seller': {'@type': 'AutoDealer', 'name': 'Fleet Way'}}
    head = ('<base href="/">' + ('<meta name="robots" content="noindex,follow">' if soon else '') +
            '<meta property="og:type" content="product"><meta property="og:site_name" content="Fleet Way"><meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:url" content="%s"><meta property="og:image" content="%s">'
            '<meta name="twitter:card" content="summary_large_image"><script type="application/ld+json" id="ld-static">%s</script>') % (e(title), e(desc), url, img, json.dumps(ld).replace('</', '<\\/'))
    s = tpl
    s = s.replace('<html lang="en">', '<html lang="en" data-stock="%s">' % stock, 1)
    s = s.replace('<head>', '<head>' + head, 1)
    s = re.sub(r'<title>[^<]*</title>', '<title>%s</title>' % e(title), s, 1)
    s = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % e(desc), s, 1)
    s = s.replace('<link rel="canonical" id="cn" href="https://fleetwaytampabay.com/vehicle">', '<link rel="canonical" id="cn" href="%s">' % url, 1)
    assert '<div id="v"></div>' in s
    s = s.replace('<div id="v"></div>', '<div id="v">%s</div>' % body, 1)
    open('trucks/%s-%s.html' % (stock, slug(v)), 'w').write(s)
    n += 1
print(n, 'truck pages')
