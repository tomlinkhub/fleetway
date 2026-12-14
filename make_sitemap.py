import json, datetime, re
B = 'https://fleetwaytampabay.com'
d = json.load(open('inventory.json'))
v = d if isinstance(d, list) else d['vehicles']
today = datetime.date.today().isoformat()
urls = [(B + '/', 1.0), (B + '/inventory', 0.9), (B + '/financing', 0.6), (B + '/sell', 0.6), (B + '/about', 0.4), (B + '/contact', 0.5)]
def slug(x): return re.sub(r'[^a-z0-9]+', '-', ('%s %s %s %s' % (x.get('year'), x.get('make'), x.get('model'), x.get('trim') or '')).lower()).strip('-')
urls += [(B + '/trucks/%s-%s' % (x['stock'], slug(x)), 0.8) for x in v if not x.get('soon')]
out = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for u, p in urls:
    out.append('<url><loc>%s</loc><lastmod>%s</lastmod><priority>%.1f</priority></url>' % (u.replace('&', '&amp;'), today, p))
out.append('</urlset>')
open('sitemap.xml', 'w').write('\n'.join(out) + '\n')
print(len(urls), 'urls')
