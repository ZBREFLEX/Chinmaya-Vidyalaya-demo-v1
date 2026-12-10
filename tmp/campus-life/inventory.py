import json,re
from pathlib import Path
from PIL import Image,ImageDraw
x=json.load(open('reference/campus-life/extracted.json',encoding='utf8'));cats=['Service to Society','Celebrations','Observations','Competitions','Co-Scholastic','Houses & Clubs','Scouts & Guides','Cubs & Bulbuls'];out=[];audit=[];allphotos=[]
for ix,it in enumerate(x):
 entries=[];end=10**9
 for p in it['pages']:
  for b in p['blocks']:
   for l in b['lines']:
    if l['text']=='Chinmaya Vidyalaya - Kolazhy.':end=min(end,p['page']*1000+l['bbox'][1])
    if 110<l['bbox'][0]<500 and (abs(l['size']-11.25)<.1 or abs(l['size']-16.5)<.1 or abs(l['size']-18)<.1):entries.append({'page':p['page'],'pos':p['page']*1000+l['bbox'][1],'y':l['bbox'][1],'text':l['text'].strip(),'size':l['size']})
 entries=sorted([l for l in entries if l['pos']<end],key=lambda l:l['pos'])
 current=None;records=[];last=None
 for l in entries:
  heading=l['size']>16
  if heading and current and last and last['size']>16 and (l['pos']-last['pos']<28 or l['text']=='Nation'):
   current['originalTitle']+=' '+l['text'];current['title']=current['originalTitle'];current['headingEnd']=l['pos'];current['endPage']=l['page']
  elif heading:
   current={'id':f'{ix}-{len(records)+1:02}','slug':'','title':l['text'],'originalTitle':l['text'],'category':cats[ix],'categories':[cats[ix]],'body':[],'startPage':l['page'],'endPage':l['page'],'headingPos':l['pos'],'headingEnd':l['pos'],'sources':[],'images':[],'notes':[]};records.append(current)
  else:
   if current is None:
    if ix in [6,7]:
     current={'id':f'{ix}-01','slug':'','title':cats[ix],'originalTitle':cats[ix],'category':cats[ix],'categories':[cats[ix]],'body':[],'startPage':l['page'],'endPage':l['page'],'headingPos':l['pos'],'headingEnd':l['pos'],'sources':[],'images':[],'notes':[]};records.append(current)
    else:audit.append({'file':it['file'],'page':l['page'],'text':l['text'],'disposition':'category introduction'});last=l;continue
   # consecutive lines remain a paragraph; page continuation remains the same paragraph
   if current['body'] and last and last['size']<16 and (l['pos']-last['pos']<28 or (l['page']==last['page']+1 and l['y']<60)):
    current['body'][-1]+=' '+l['text']
   else:current['body'].append(l['text'])
   current['endPage']=l['page']
  audit.append({'file':it['file'],'page':l['page'],'text':l['text'],'record':current['id']});last=l
 # collect authentic images only, exclude common logo/banner before content on first page
 photos=[];seen=set()
 for p in it['pages']:
  for im in p['images']:
   if im['width']<100 or im['height']<80:continue
   rects=[r for r in im['rects'] if r[1]+p['page']*1000<end and not(p['page']==1 and r[1]<400)]
   if not rects:continue
   if im['digest'] in seen:continue
   seen.add(im['digest']);r=rects[0];photo={**im,'page':p['page'],'pos':p['page']*1000+r[1],'photoIndex':len(photos)+1,'categoryIndex':ix};photos.append(photo)
 for photo in photos:
  if ix in [0,3,5] or ix==4:
   target=next((r for r in records if r['headingPos']>photo['pos']),records[-1])
  else:target=next((r for r in reversed(records) if r['headingPos']<photo['pos']),records[0])
  target['images'].append(photo);target['startPage']=min(target['startPage'],photo['page']);target['endPage']=max(target['endPage'],photo['page']);photo['record']=target['id']
 for rec in records:
  rec['slug']=re.sub(r'[^a-z0-9]+','-',rec['title'].lower()).strip('-')+'-'+rec['id'];rec['sources']=[{'file':it['file'],'pages':list(range(rec['startPage'],rec['endPage']+1)),'originalTitle':rec['originalTitle'],'body':rec['body'].copy()}]
 out+=records;allphotos+=photos
 print(cats[ix],len(records),'photos',len(photos))
 thumbs=[]
 for photo in photos:
  im=Image.open(photo['file']).convert('RGB');im.thumbnail((220,150));t=Image.new('RGB',(240,190),'#eee');t.paste(im,((240-im.width)//2,25));ImageDraw.Draw(t).text((5,5),f"{ix}-{photo['photoIndex']} p{photo['page']} -> {photo['record']}",fill='black');thumbs.append(t)
 for start in range(0,len(thumbs),20):
  sheet=Image.new('RGB',(1200,760),'white')
  for j,t in enumerate(thumbs[start:start+20]):sheet.paste(t,((j%5)*240,(j//5)*190))
  sheet.save(f'tmp/campus-life/photos-{ix}-{start//20}.jpg')
Path('tmp/campus-life/inventory.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf8')
Path('reference/campus-life/text-audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2),encoding='utf8')
Path('tmp/campus-life/inventory.txt').write_text('\n\n'.join(r['id']+' '+r['title']+' | p'+str(r['startPage'])+'-'+str(r['endPage'])+' | photos '+','.join(str(im['photoIndex']) for im in r['images'])+'\n'+'\n'.join(r['body']) for r in out),encoding='utf8')
