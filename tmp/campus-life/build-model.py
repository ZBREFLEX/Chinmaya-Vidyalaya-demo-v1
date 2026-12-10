import json,re,collections
from pathlib import Path
from PIL import Image
x=json.load(open('tmp/campus-life/inventory.json',encoding='utf8'));by={r['id']:r for r in x}
# A seminar illustration sits inside the Samanvayam report's additional seminar text.
photo=next(p for p in by['4-06']['images'] if p['photoIndex']==5);by['4-06']['images'].remove(photo);by['4-05']['images'].append(photo)
for a,b in [('1-07','2-01'),('2-32','2-33'),('3-17','3-18')]:
 aa,bb=by[a],by[b];aa['sources']+=bb['sources'];aa['categories']=list(dict.fromkeys(aa['categories']+bb['categories']));aa.setdefault('aliases',[]).extend([bb['id'],bb['slug'],bb['title']]);aa['notes'].append('Verified duplicate report merged; original wording and references retained in sources.')
 seen={im['digest'] for im in aa['images']};aa['images'] += [im for im in bb['images'] if im['digest'] not in seen];x.remove(bb)
notes={'1-01':'Heading only: no report, still image or embedded video available in the supplied printout.','1-02':'Heading only: no report, still image or embedded video available in the supplied printout.','1-13':"Kerala Piravi heading is followed by a repeated Children's Day report dated 14 November 2017. Retained verbatim; event date for this heading is unresolved.",'2-05':'Pi Day heading is followed by the Philately Club inauguration report. Retained verbatim; the occasion/date for the heading is unresolved.','2-14':'Source says 1st Annual Athletic Meet; do not silently change to 41st.','2-25':'The source groups a Cubs/Bulbuls centenary statement and an alumni account below the energy-conservation report. All text retained under its original heading.','4-03':'The source groups additional Swamini, career-counselling and motivational sessions after the adolescent-education account. All supplied text retained.','4-04':'The source combines multiple seminar accounts and ends with the incomplete wording "the functioning of".','4-05':'The Samanvayam entry also contains several career/success seminar accounts. All source text and associated illustrations retained.','4-13':'The supplied adjacent photograph shows a different seminar setting; association follows the source layout without naming the pictured speaker.','2-28':'Closely related World Environment Day account also appears in Houses & Clubs; wording/image encodings differ and both versions are preserved.','5-07':'Closely related World Environment Day account also appears in Observations; both source versions are retained.'}
for rid,note in notes.items():by[rid]['notes'].append(note)
# Several 2017 celebration illustrations are visibly broken placeholders in the original PDF.
for rid in ['1-15','1-16','1-17','1-18','1-19','1-20','1-23','1-24','1-25']:by[rid]['notes'].append('Original webpage printout shows broken image placeholders; no authentic image data is available for these placeholders.')
months=r'(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.?'
day=r'\d{1,2}\s*(?:st|nd|rd|th)?';year=r'(?:19|20)\d{2}'
full=re.compile(r'(?:'+day+r'\s*(?:of\s*)?'+months+r'\s*,?\s*'+year+r'|'+months+r'\s*'+day+r'\s*,?\s*'+year+r'|\b\d{1,2}[./-]\d{1,2}[./-](?:\d{4}|\d{2})\b)',re.I)
partial=re.compile(r'(?:'+day+r'\s*(?:of\s*)?'+months+r'|'+months+r'\s*'+day+r')',re.I)
manual={'0-07':'13.11.2017; 14.11.17','0-11':'13th January 2017','0-12':'19th January 2017','1-04':'August 15th','1-13':'','2-05':'','1-31':'21st and the 22nd May','1-38':'','1-19':'August 15','1-37':'30th June','1-49':'','1-11':'','1-23':'','2-18':'','2-19':'','3-08':'26th , 27th and 28th October 2017','3-11':'19th, 21st and 22nd October 2016','3-20':'1st and 3rd September','4-08':'12th and 13th November 2017','4-11':'30.7.17; 24/07/2017'}
assets={};photoaudit=[]
for r in x:
 r['aliases']=list(dict.fromkeys(r.get('aliases',[])+[r['title']]))
 text=' '.join(r['body']);raw_title=r['originalTitle'];dates=full.findall(text);academic=re.search(r'\b20\d{2}\s*-\s*(?:20)?\d{2}\b',raw_title)
 if r['id'] in manual:date=manual[r['id']]
 elif academic:date=academic.group()+(' · '+partial.search(text).group() if partial.search(text) else '')
 elif dates:date=dates[0]
 else:
  titleyear=re.search(r'\b20\d{2}\b',raw_title)
  date=titleyear.group() if titleyear else partial.search(text).group() if partial.search(text) else ''
 r['originalDateText']=date;r['dateText']=date or 'Date not recorded';r['years']=list(dict.fromkeys(re.findall(r'\b(?:19|20)\d{2}\b',date)))
 if not r['years'] and date and re.search(r'\b\d{1,2}[./-]\d{1,2}[./-]\d{2}\b',date):r['years']=['20'+re.search(r'\d{1,2}[./-]\d{1,2}[./-](\d{2})\b',date).group(1)]
 if academic and r['id'] not in manual:
  first=int(academic.group()[:4]);second=academic.group().split('-')[1].strip();second=int(second) if len(second)==4 else int(str(first)[:2]+second);r['years']=list(dict.fromkeys(r['years']+[str(first),str(second)]))
 r['datePrecision']='academic-year' if academic else 'day' if dates and date else 'year' if r['years'] else 'partial' if date else 'unknown';r['parsedDate']=None
 r['themes']=['service'] if r['category']=='Service to Society' else ['leadership'] if r['category'] in ['Co-Scholastic','Houses & Clubs','Scouts & Guides','Cubs & Bulbuls'] else ['culture']
 if re.search(r'investiture|club|reading|leadership',r['title'],re.I):r['themes']=list(dict.fromkeys(r['themes']+['leadership']))
 if re.search(r'environment|garden|seed|haritha|swach|conservation|plastic',r['title'],re.I):r['themes']=list(dict.fromkeys(r['themes']+['service']))
 r['excerpt']=text[:170].rsplit(' ',1)[0]+'…' if len(text)>170 else text or ('Photographs from '+r['title']+'.' if r['images'] else 'A heading preserved from the school archives.')
 if r['id'] in ['1-13','2-05']:r['excerpt']='Open the original archived report and its supplied photographs.'
 r['images'].sort(key=lambda im:im['pos'])
 imgs=[]
 for i,im in enumerate(r['images']):
  key=im['digest'];source={'file':next((s['file'] for s in r['sources'] if im['page'] in s['pages']),r['sources'][0]['file']),'page':im['page'],'xref':im['xref'],'digest':key}
  if key not in assets:
   original=Image.open(im['file']).convert('RGB');original.thumbnail((1800,1800));w,h=original.size;base=Path('public/images/campus-life')/key;original.save(str(base)+'.webp',quality=86,method=4)
   preview=original.copy();preview.thumbnail((640,640));preview.save(str(base)+'-preview.webp',quality=80,method=4)
   assets[key]={'src':'/images/campus-life/'+key+'.webp','preview':'/images/campus-life/'+key+'-preview.webp','width':w,'height':h,'previewWidth':preview.width,'previewHeight':preview.height}
  caption=r['title']+' — from the school archives. Image '+str(i+1)+'.'
  if r['id']=='4-11' and im['photoIndex']==13:caption='Dr T P Sethumadhavan (caption supplied with the archive image).'
  imgs.append({**assets[key],'id':key,'alt':r['title']+' — archive image '+str(i+1),'caption':caption,'sources':[source]});photoaudit.append({'record':r['id'],**source})
 r['images']=imgs
 for k in ['headingPos','headingEnd','startPage','endPage']:r.pop(k,None)
# Original uppercase programme headings retained separately from display labels.
for rid,title in [('6-01','SCOUTS AND GUIDES'),('7-01','CUBS AND BULBULS')]:by[rid]['originalTitle']=title;by[rid]['sources'][0]['originalTitle']=title
# Source date shown in the image, not invented from printing metadata.
for rid in ['0-11','0-12']:by[rid]['notes'].append('Exact date is supplied in the associated presentation image.')
Path('src/content/campusLife.json').write_text(json.dumps(x,ensure_ascii=False,indent=2),encoding='utf8')
Path('reference/campus-life/photo-audit.json').write_text(json.dumps(photoaudit,ensure_ascii=False,indent=2),encoding='utf8')
Path('reference/campus-life/inventory.json').write_text(json.dumps([{k:r[k] for k in ['id','slug','title','category','categories','dateText','datePrecision','years','sources','notes']} for r in x],ensure_ascii=False,indent=2),encoding='utf8')
print('Records',len(x),'assets',len(assets),'associations',sum(len(r['images']) for r in x));print(collections.Counter(c for r in x for c in r['categories']))
for r in x:print(r['id'],r['title'],'|',r['dateText'],'|',','.join(r['years']))
