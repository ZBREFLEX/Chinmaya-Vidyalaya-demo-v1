import json,re
from pathlib import Path
p=Path('src/content/academics.json');d=json.loads(p.read_text(encoding='utf8'));x=json.load(open('reference/academics/extracted.json',encoding='utf8'));combs=[]
for page in x[1]['pages']:
 text=page['text'];text=text[text.index('English,'):];ends=[i for i,c in enumerate(text) if ord(c)>60000];
 if 'Chinmaya Vidyalaya -' in text:ends.append(text.index('Chinmaya Vidyalaya -'))
 text=text[:min(ends)] if ends else text
 for raw in re.findall(r'English,.*?(?=English,|$)',text,re.S):combs.append((' '.join(raw.split()),page['page']))
assert len(combs)==27
for c,(raw,page) in zip(d['combinations'],combs):c['raw']=raw;c['subjects']=[s.strip() for s in raw.split(',')];c['source']['page']=page
p.write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf8')
print('\n'.join(c['raw'] for c in d['combinations']))
