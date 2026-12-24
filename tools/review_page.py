"""The Good or bad page (Dec 23, 2026; the user: "so I can just label each picture as good or bad with a touch"): a private page on
claude.ai with one picture at a time, its answers read back from the page's database (collection `answers`).

  python tools/review_page.py            gathers overnight/review/<set>/list.json and its pictures into overnight/review/site/

list.json: [{"id", "file", "title", "ask", "set"?, "info"?}]; beside it, set.json may say {"title", "about", "why": [reasons to tap for a Bad]}.
A list whose items have a "set" becomes a set for each. Keep an item's id when its picture is made again; a picture that's changed for a
new answer needs a new id. Publish site/ with publish_files (index.html, sets.json, p/*), to the same page each time (its slug: SLUG)."""
import glob, hashlib, json, os, shutil
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); R = HERE + '/overnight/review/'; OUT = R + 'site/'
SLUG = '43d1830f-05ae-4750-ba5f-f4f4089fd9e5'

def main():
    shutil.rmtree(OUT + 'p', ignore_errors=True); os.makedirs(OUT + 'p'); S = {}
    for f in sorted(glob.glob(R + '*/list.json')):
        d = os.path.dirname(f); k = os.path.basename(d); o = json.load(open(d + '/set.json', encoding='utf8')) if os.path.exists(d + '/set.json') else {}
        for i in json.load(open(f, encoding='utf8')):
            one = o.get('one') or not i.get('set'); name = (o.get('title') or k) if one else i['set']; key = k + ('' if one else '-' + ''.join(c if c.isalnum() else '-' for c in name.lower()))      # (one: a single set, the item's own set before its title)
            if one and i.get('set'): i['title'] = i['set'] + ': ' + i['title']
            T = S.setdefault(key, {'key': key, 'title': name, 'about': o.get('about', ''), 'why': o.get('why'), 'items': []})
            p = '%s/%s' % (d, i['file']); h = hashlib.md5(open(p, 'rb').read()).hexdigest()[:6]; q = 'p/%s-%s-%s%s' % (key, i['id'], h, os.path.splitext(p)[1]); shutil.copy(p, OUT + q)
            T['items'].append({'id': i['id'], 'src': q, 'title': i['title'], 'ask': i.get('ask', '')})
    json.dump(list(S.values()), open(OUT + 'sets.json', 'w', encoding='utf8', newline='\n'), ensure_ascii=False, indent=1); shutil.copy(HERE + '/tools/review_page.html', OUT + 'index.html')
    F = glob.glob(OUT + 'p/*'); print(len(F), 'pictures', sum(map(os.path.getsize, F)) // 1024, 'KB', {k: len(v['items']) for k, v in S.items()})

if __name__ == '__main__': main()
