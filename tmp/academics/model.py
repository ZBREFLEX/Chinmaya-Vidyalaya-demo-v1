import pymupdf as f,json,re
from pathlib import Path
x=json.load(open('reference/academics/extracted.json',encoding='utf8'))
comb=[]
doc=f.open('reference/academics/SUBJECT COMBINATIONS OFFERED IN SENIOR SECONDARY.pdf')
for i,p in enumerate(doc):
 for t in p.find_tables(clip=f.Rect(110,0,510,760)).tables:
  for row in t.extract():
   for cell in row:
    if cell and cell.startswith('English,'):
     raw=' '.join(cell.split());
     if raw not in [c['raw'] for c in comb]:comb.append({'raw':raw,'source':{'file':x[1]['file'],'page':i+1}})
# Source table extraction sometimes combines parent container; use text blocks for exact rows.
if len(comb)!=27:
 comb=[]
 for i,p in enumerate(doc):
  for b in p.get_text('blocks'):
   raw=' '.join(b[4].split())
   if raw.startswith('English,'):comb.append({'raw':raw,'source':{'file':x[1]['file'],'page':i+1}})
assert len(comb)==27,len(comb)
for i,c in enumerate(comb):
 c.update(id='combination-'+str(i+1),stream='Science' if i<14 else 'Commerce' if i<20 else 'Humanities',number=i+1 if i<14 else i-13 if i<20 else i-19,subjects=[s.strip() for s in c['raw'].split(',')],ambiguous='Economics Psychology' in c['raw'])
results=[];group='class-x';doc=f.open('reference/academics/RESULTS ARCHIVE.pdf');year=''
overrides={'ANAIKA AFSAL':'2018-2019','V. P. S. RITWIKA':'2007-2008','MRIDULA. N.':'1998-1999','POORNIMA. Y.':'1996-1997','KEERTHI SAGAR':'2009-2010','PARVATHI MOHAN':'2017-2018'}
for i,p in enumerate(doc):
 if i==3:group='science'
 for ti,t in enumerate(p.find_tables().tables):
  rows=t.extract()
  if i==3 and len(rows[0])!=3:continue
  if i==4 and ti==1:group='commerce'
  if i==6 and ti==1:group='humanities'
  for row in rows:
   row=row[2:5] if len(row)==7 else row
   if len(row)!=3:continue
   y,n,v=row
   if not n or not v or not re.fullmatch(r'\d{2}(?:\.\d+)?',v):continue
   n=' '.join(n.split())
   if y and re.search(r'\d{4}',y):year=y
   raw=overrides.get(n,year)
   results.append({'id':f'{group}-{len(results)+1:03}','category':group,'year':re.sub(r'\s','',raw),'sourceYear':raw,'name':n,'percentage':v,'source':{'file':x[5]['file'],'page':i+1}})
resources=[];seen=set()
for p in x[3]['pages']:
 for l in p['links']:
  if 'drive.google' not in l['uri'] or l['uri'] in seen:continue
  seen.add(l['uri']);label=l['label'];cl=re.search(r'STD (\d+)',label)
  if not cl:continue
  stream='Science' if 'Science' in label else 'Commerce' if 'Commerce' in label else ''
  resources.append({'id':'paper-'+str(len(resources)+1),'class':cl[1],'stream':stream,'year':'2021-2022','title':f'Class {cl[1]}'+(' '+stream if stream else '')+' question papers','kind':'folder' if '/folders/' in l['uri'] else 'document','url':l['uri'],'source':{'file':x[3]['file'],'page':p['page'],'label':label,'rect':l['rect']}})
assessment=[]
for i,p in enumerate(x[2]['pages'][:2]):
 text=p['text'];text=text[text.index('CBSE has introduced'):] if i==0 else text
 text=text.split('Chinmaya Vidyalaya - Kolazhy.')[0].split('\uf2be')[0]
 assessment.append(' '.join(text.split()))
data={'combinations':comb,'results':results,'resources':resources,'assessmentOriginal':assessment,'training':{'title':'Training Programmes 2019-2020','url':'https://chinmayavidyalaya.org/assets/img/pdf/Teachers_Training_Programmes_2019-20.pdf#toolbar=0','source':{'file':x[4]['file'],'page':1}},'curriculum':{'stages':['Nursery','Primary','Middle','Secondary','Senior Secondary (+2)'],'affiliation':'The Vidyalaya is affiliated to the Central Board of Secondary Education, New Delhi and the school prepares students for the All India Secondary School Examination and All India Senior School Certificate Examination.','pattern':'5+3+2+2 (10+2)','medium':'English','strength':'Total number of students of this Vidyalaya is approximately 2000, from LKG to Class VII each of them have 3 divisions. Class VIII to XII have 4 divisions each.','source':{'file':x[0]['file'],'pages':[1,2]}},'historicalNote':'From 2009 onwards Continuous Comprehensive Evaluation (CCE) and Grading System introduced by CBSE.'}
Path('src/content/academics.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
print('Combinations',len(comb),'Resources',len(resources),'Results',len(results))
from collections import Counter
print(Counter(r['category'] for r in results))
