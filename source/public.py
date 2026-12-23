"""Make the public copy of both pages: python -X utf8 public.py <folder of the public repo>
The pages are complete. A tag asks search engines not to list them."""
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1]
for name in ('roadmap', 'product'):
    t = open(f'{here}/../{name}/index.html', encoding='utf8').read()
    t = t.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex,nofollow">', 1)
    os.makedirs(f'{out}/{name}', exist_ok=True); open(f'{out}/{name}/index.html', 'w', encoding='utf8', newline='\n').write(t)
open(f'{out}/index.html', 'w', encoding='utf8', newline='\n').write('<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=product/"><title>Project 7</title></head><body style="background:#03060f;color:#fff;font:18px system-ui;padding:40px"><a style="color:#9cccff" href="product/">What we are making</a></body></html>\n')
open(f'{out}/.nojekyll', 'w').close()
open(f'{out}/README.md', 'w', encoding='utf8', newline='\n').write('# Project 7, explained\n\n- [What we are making](https://b25bb1004-wq.github.io/project7-explained/product/): practice tasks for biology AI, with a small one you can run.\n- [The roadmap](https://b25bb1004-wq.github.io/project7-explained/roadmap/): forty steps from an idea to a company.\n\nProtein shapes: Protein Data Bank.\n')
