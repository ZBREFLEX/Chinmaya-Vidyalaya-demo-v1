import json,re,shutil
from pathlib import Path
from PIL import Image

root=Path('.')
x=json.loads(Path('reference/highlights/extracted.json').read_text(encoding='utf8'))
photos=json.loads(Path('tmp/highlights/photos.json').read_text())
checks=json.loads(Path('reference/highlights/video-checks.json').read_text())
audit=[]
def lines(ix):
 out=[];end=1e9
 for p in x[ix]['pages']:
  for b in p['blocks']:
   for l in b['lines']:
    pos=p['page']*1000+l['bbox'][1]
    if l['text']=='Chinmaya Vidyalaya - Kolazhy.':end=min(end,pos)
    if 110<l['bbox'][0]<500 and (abs(l['size']-11.25)<.1 or abs(l['size']-16.5)<.1):out.append(dict(l,page=p['page'],pos=pos))
 return sorted([l for l in out if l['pos']<end],key=lambda l:l['pos'])
def asset(i,title,poster=False):
 im=photos[i];d=im['digest'];dest=Path('public/images/highlights');dest.mkdir(parents=True,exist_ok=True)
 original=Image.open(im['file']).convert('RGB')
 for suffix,w in [('',1800),('-preview',640),('-thumb',320)]:
  a=original.copy();a.thumbnail((w,w*2));a.save(dest/f'{d}{suffix}.webp',quality=88)
 shutil.copyfile(im['file'],dest/Path(im['file']).name)
 return dict(id=d,src=f'/images/highlights/{d}.webp',preview=f'/images/highlights/{d}-preview.webp',thumbnail=f'/images/highlights/{d}-thumb.webp',originalSrc=f'/images/highlights/{Path(im["file"]).name}',width=original.width,height=original.height,previewWidth=min(original.width,640),thumbnailWidth=min(original.width,320),alt=title,caption=title,poster=poster,sources=[dict(file=x[im['fileIndex']]['file'],page=im['page'],xref=im['xref'],digest=d,rects=im['rects'])])
def slug(s):return re.sub('[^a-z0-9]+','-',s.lower()).strip('-')
def record(ix,n,title,start,end,ims,category,year='',date='',summary='',extra=None):
 ls=[l for l in lines(ix) if start<=l['pos']<end];body=[];last=None
 for l in ls:
  audit.append(dict(file=x[ix]['file'],page=l['page'],text=l['text'],record=f'{"a" if ix==0 else "g"}-{n:02}'))
  if l['size']>16:continue
  if body and last and (l['pos']-last['pos']<24 or (l['page']==last['page']+1 and l['bbox'][1]<65)):body[-1]+=' '+l['text']
  else:body.append(l['text'])
  last=l
 categories=category.split('|');rid=f'{"a" if ix==0 else "g"}-{n:02}'
 imageobjects=[asset(i,title,ix==0 and i not in [15,16,17,24,25,26,27,28,29,30,31,32,39]) for i in ims]
 pages=sorted(set([l['page'] for l in ls]+[photos[i]['page'] for i in ims]))
 years=[year] if year else []
 r=dict(id=rid,slug=slug(title)+'-'+rid,title=title,originalTitle=' '.join(l['text'] for l in ls if l['size']>16),category=categories[0],categories=categories,body=body,images=imageobjects,sources=[dict(file=x[ix]['file'],pages=pages,originalTitle=' '.join(l['text'] for l in ls if l['size']>16),body=body.copy())],notes=[],aliases=[],originalDateText=date or year,dateText=date or year or 'Year not recorded',years=years,datePrecision='year' if year else 'unknown',parsedDate=None,themes=[],excerpt=summary or (body[0][:220] if body else title),videos=[])
 if extra:r.update(extra)
 return r

A=[]
def early(title,ims,cat,year,body,notes=None):
 r=record(0,len(A)+1,title,0,0,ims,cat,year,summary=body[0]);r['body']=body;r['verifiedTranscription']=body;r['notes']=notes or [];A.append(r)
early('Class X Artificial Intelligence centum achievers',[0,3],'Academic','2025–26',['SSE Class X 2025–26: centum achievers in Artificial Intelligence.','Aindavi P B; Pranav Pramesh Netiyil; Nived Sunil; K Nandinikrishna; Vishnu Kottaparambil; Rudra R Nair; Sidharth Hari P S; Devisree Asish V; Bhagyalakshmi Ramaswamy; Parvathy K P; Tanmaya Nair; Keerthana N S; Sudharshana S Nair; Smrithi P A.'])
early('Class X Sanskrit and Malayalam centum achievers',[1],'Academic','2025–26',['SSE Class X 2025–26. Sanskrit: Bhagyalakshmi Ramaswamy and Tanmaya Nair. Malayalam: S Meera and Shreya Sahadevan.'])
early('Class X Mathematics, Science and Social Science centum achievers',[2],'Academic','2025–26',['SSE Class X 2025–26. Mathematics: Ashlin Gregory Cheruvathoor. Science: Devisree Asish V, Ashlin Gregory Cheruvathoor and Sidharth Hari P S. Social Science: Ashlin Gregory Cheruvathoor, Bhagyalakshmi Ramaswamy and Aindavi P B.'])
early('Class X CBSE board examination school toppers',[4],'Academic','2025–26',['Grade X, CBSE board examination 2025–26: Ashlin Gregory Cheruvathoor — 99.4%; Sidharth Hari P S — 99%; Devisree Asish V — 98.8%.'])
early('Class X: 90% and above',[5],'Academic','2025–26',['“90% and above — Excellence redefined”: SSE Class X 2025–26 recognition poster. The complete portrait roster is preserved in the original poster.'],['Dense roster: individual names not fully transcribed; do not treat unverified OCR as facts.'])
early('Thrissur District Yogasana Competition',[6],'Sports','',['Conducted by Thrissur District Yoga (P&R) Association. Adinath P: third prize, Sub Junior Boys. Sreeram P R: fifth prize, Junior Boys.'])
early('Vidyarthi Vigyan Manthan: state-level camp qualification',[7],'Academic|Quiz & Competitions','',['Sanviya Sankar, Class 11, qualified for the state-level camp of Vidyarthi Vigyan Manthan.'])
early('CBSE State Kalotsav: Aarathy Arun',[8],'Arts & Culture','',['Aarathy Arun: first prize in Folk Dance, Category 2, CBSE State Kalotsav.'])
early('Young Innovators Programme 8.0',[9],'Academic|Quiz & Competitions','',['Sreehari Pramod and Prituh V cleared the first level and successfully competed at the district level of Young Innovators Programme 8.0.'])
early('CBSE State Kalotsav: Niranjan R',[10],'Arts & Culture','',['Niranjan R: third prize in Violin, Category 4, CBSE State Kalotsav.'])
early('CBSE State Kalotsav: Sharan S Kumar',[11],'Arts & Culture','',['Sharan S Kumar: third prize in Mimicry, Category 3, CBSE State Kalotsav.'])
early('CBSE Regional Science Exhibition: national-level selection',[12],'Academic|Quiz & Competitions','',['Devaamsh Arun Mampazhy and Smrithi Vuba were toppers in the CBSE Regional Science Exhibition, sub-theme Emerging Technologies, and selected to the national level.'])
early('National Superhero Child Excellence Awards',[13],'Academic|School & Staff Recognition','2025',['Vamika G R: Pandit Jawaharlal Nehru National Superhero Child Excellence Awards 2025, for outstanding excellence, creativity and courage in Education & Academic Achievements.'])
early('District and national abacus examination ranks',[14],'Academic|Quiz & Competitions','2025',['District Level Abacus Exam 2025: Vihaan K C — Category A, first rank; Ashvika Ajith — Junior Abacus, first rank; Sidharth Madav S — Category A, third rank; Meenakshi Srinath — Junior Abacus, third rank.','National Level Abacus Exam 2025: Ryan Robben — Category D, first rank.'])
# Positions join cross-page reports, never use a page as a record boundary.
specs=[
('SSCT Cricket Champion 2025',16500,17730,[15],'Sports','2025',''),
('Kalotsav 2025',17730,18340,[16],'Arts & Culture','2025',''),
('Kho-Kho Tournament 2025–26',18340,19500,[17,18],'Sports','2025–26',''),
('Swimming Competition 2025–26',19500,20500,[19],'Sports','2025–26',''),
('Flowers Star Singer Season 6',20500,21500,[20],'Arts & Culture','',''),
('Basketball Tournament 2025–26',21500,22500,[21],'Sports','2025–26',''),
('Online Ramayana Prashnothari Competition',22500,23500,[22],'Quiz & Competitions','2025','15 August 2025'),
('Kids Kho Kho Championship: selection',23500,24500,[23],'Sports','2025','17 August 2025 · championship date'),
('SSCT Indoor Games 2025',24500,24650,[],'Sports','2025',''),
('CBSE Cluster X and National Football Tournament',24650,25170,[],'Sports','2019–20','2019–20'),
('Ujjwal Prathibha Award: final-round qualification',25170,25350,[],'Quiz & Competitions','',''),
('Infinitum Final Quiz',25350,25550,[],'Quiz & Competitions','2019','15 September 2019'),
('Amrutha TV Shreshta Bharatham',25550,26245,[],'Arts & Culture|Quiz & Competitions','2019','25 August 2019'),
('Patriotic Song Competition',26245,26450,[],'Arts & Culture','',''),
('Thrissur District Athletic Meet',26450,26630,[],'Sports','2019–20','18–21 September · 2019–20 meet'),
('Sahodaya and Cluster Basketball Tournaments',26630,27190,[],'Sports','2019','20 September; 16–19 October 2019'),
('Letter Writing Competition',27190,27615,[24],'Quiz & Competitions','',''),
('CBSE Results 2019',27615,29325,[],'Academic','2019','March 2019 examinations'),
('Qureka 2018 and recognition reports',29325,30710,[25,26],'Quiz & Competitions|Sports|Academic','2018','22 November 2018 · Qureka'),
('CCRT scholarship and recognition reports',30710,32370,[27,28],'Arts & Culture|Academic|School & Staff Recognition','','Various dates recorded in report'),
('KGMOA – Amrithakiranam Quiz',32370,32630,[],'Quiz & Competitions','','27 January · year not recorded'),
('Outstanding Award by Indian Association of the Blind',32630,33150,[],'School & Staff Recognition','',''),
('Nakshathravanam project recognition',33150,33580,[29],'School & Staff Recognition','2016–2017','6 February 2018 · project 2016–2017'),
('National Abacus Competition',33580,33740,[],'Academic|Quiz & Competitions','2018','26 January 2018'),
('Olympiads: national English first rank',33740,34395,[30],'Academic|Quiz & Competitions','',''),
('All India General Knowledge Examination',34395,34595,[],'Academic|Quiz & Competitions','2017–2018','2017–2018'),
('Brainfeed School Excellence Award',34595,35060,[],'School & Staff Recognition','2017',''),
('OISCA Environment Enrichment Award: source entry',35060,36020,[31],'School & Staff Recognition','',''),
('Asian and Indian Book of Records: instrumental performance',36020,36480,[32],'Arts & Culture','',''),
('Cub and Bulbul leadership and service recognition',36480,37460,[33],'School & Staff Recognition','2017','22 February 2017 · service decoration'),
('CBSE merit certificates: AISSE 2016',37460,38420,[34],'Academic','2016','AISSE 2016'),
('Thrissur District Under-14 Cricket Team: selection',38420,39150,[35],'Sports','','2016–1017 · as printed in source'),
('District CBSE Kids’ Fest',39150,39555,[36],'Arts & Culture|Quiz & Competitions','2017','5–6 January 2017'),
('Thrissur Sahodaya Throwball Tournament',39555,40505,[37],'Sports','2017','2017 · poster'),
('State Masters Athletic Championship',40505,42000,[38,39],'Sports|School & Staff Recognition','2017','2017')]
for t,s,e,ims,c,y,d in specs:A.append(record(0,len(A)+1,t,s,e,ims,c,y,d))
def bytitle(part):return next(r for r in A if part.lower() in r['title'].lower())
bytitle('swimming')['body'] += ['Poster details: Karthik S, Under 12: breaststroke 50 m first, backstroke 100 m third, freestyle 100 m second. V Vaishnav Charan, boys Under 16: freestyle 100 m third. Arundhathi Krishna K, Under 14 girls: freestyle third and backstroke third. Siva Nand Menon, Under 16 boys: backstroke 50 m first and freestyle 200 m first. Devadath K Ravi, Under 19 boys: backstroke 50 m first and backstroke 100 m first.','Under 19 boys 4×50 relay: first prize — Maegeoz Shenil Pudussery, Gevaerz Shenil Pudussery, Mohammed Zayan P A and Devadath K Ravi.']
bytitle('Prashnothari')['body'].append('Poster: Bhadra K, Class 5, first prize in the All Kerala Chinmaya Mission Online Ramayana Prashnothari Competition on 15 August 2025.')
for part,note in [('Patriotic Song','The supplied description repeats the Infinitum Quiz report and does not substantiate the patriotic-song outcome.'),('OISCA','The source heading names an OISCA award, but its description reports a Model Union Council, farming competition and reading competition. Their relationship to the heading is unresolved.'),('Cricket Team','The report prints 2016–1017. The poster confirms Under-14 selection but supplies no year. Name spellings differ: report Akarsh A Krishnamoorthy / Sumit Chakraborty; poster Akarsh A Krishnamurthy (7B) / Sumith Chakravarthy (8A).')]:
 r=bytitle(part);r['notes'].append(note);r['publicNote']=note
 if part in ['Patriotic Song','OISCA']:r['sourceBody']=r['body'];r['body']=[];r['excerpt']=note
bytitle('Cub and Bulbul')['body'].append('Poster: Smt. Anitha Mohan (Teacher–Nursery) received the Long Service Decoration Badge & Certificate 2017 from Kerala State Bharat Scouts and Guides on 22 February 2017 at the State Headquarters in Thiruvananthapuram, in recognition of faithful and efficient service.')
bytitle('merit certificates')['body'].append('Poster roster: Ajith Suresh Kumar; Jishnu Vijay M; A K Aparna; Gayathri Krishnan; Lakshmi Raghavan; Meenu O; Sivaranjini M N; Sreelakshmi Dileep; Yamuna T; Adith Krishna; Adveidh Krishna; Nithin K Rajendran; Gayathri Krishnadas; Karthika R; Meera M P; Asif Moideen; Anagha K S; Anushma P; Gayathri Sandeep; Pallavi Muraleedharan; Parvathy Venugopal; Sheethal Maria T S; Shree Lakshmi Lanish; Yamuna Bindu.')
bytitle('Kids’ Fest')['body'].append('Poster: Kids Fest 2017, 5 and 6 January at CSM Central School, Edassery, Thalikulam, Thrissur. Individual prizes: Pavithra Menon, third, Story Telling (Malayalam), Category 1; Angelo Tom Jai (2A), first, Recitation (Malayalam), Category 2; Alena Santhosh (2C), first, Story Telling (English), Category 2; Sayana Mohandas (2C), third, Folk Dance, Category 2. Group prizes: Group Action Song (English), second, Category 1; Group Recitation (English), second, Category 2; Group Dance, third, Category 2.')
bytitle('State Masters')['notes'].append('Poster corroborates 800 m first and 400 m third. The source prose additionally reports 1500 m third; retained as supplied.')
bytitle('Flowers')['publicNote']='The poster names the programme “Flowers Top Singer Season 6”; the original heading and report use “Flowers Star Singer Season 6”. Both document second-round qualification, not a programme win.'
bytitle('Nakshathravanam')['years']=['2018','2016–2017']
bytitle('OISCA')['body']=[
 'Accompanying recognition reports, distinct from the unsubstantiated OISCA heading:',
 'At Hari Sri Vidya Nidhi School’s Hari Sri Model Union Council (21–23 June 2017), Viswanath Saj (XI C) was adjudged Best Delegate. Akhil Gopakumar (XI C) received an Honorable Mention; Thomas Babychan (X C) and Shivani Kartha (XI B) received participation certificates.',
 'The source records a consolation prize for Ajul R Krishnan (IX C) and Edwin NL (IX D) on Modern Farming Methods at Krishi Vismayam on 15 July 2017, conducted by Mathrubhumi Seed and Thrissur High Tech Farmers Organisation.',
 'At the Thrissur District Library Council reading competition, Lynn Mary Jose (VIII B) received second prize, a certificate and Rs 1000. No date is supplied for this account.'
]
for r in A:
 if r['title'].startswith('Flowers'):r['excerpt']='Vasuki Narayan (Class 2) qualified for the second round of Season 6. The source wished her well for the final audition.'
 if r['title'].startswith('Kids Kho'):r['excerpt']='Rithvin M Ravindran was selected for the Kerala State Kids Kho Kho Championship scheduled for 17 August 2025 in Trivandrum.'
 if r['title'].startswith('CBSE Results'):r['excerpt']='Historic March 2019 Class X and XII results, scholarships and recognition reports, with the supplied figures retained.'
 if not r['excerpt']:r['excerpt']=r['title']
 # Restore source list/paragraph boundaries without changing any supplied words.
 if r['id'] in ['a-30','a-32','a-33','a-34']:
  starts=['In CBSE Class X Examination','Department of Science and Technology','Students received medals','Kerala Government Medical Officers Association','Our student of class VI','The abstract about smart wallet','Our school team of two class 7','Students also took part','In keeping with our policy','Cluster basketball tournament','Another chance to experience','Chinmaya Vidyalaya Thrissur achieved','2 of our students','Our Vidyalaya received the Certificate','Gokul Krishna T','SmtLatha E T','Nirmalamatha central School']
  pattern=r' (?='+'|'.join(re.escape(t) for t in starts)+')'
  r['body']=[part for p in r['body'] for part in re.split(pattern,p)]

G=[]
gs=[
('Independence Day 2025',1400,2100,[40],'2025',''),('Food Fest',2100,2430,[41],'',''),('Drug Awareness',2430,2760,[42],'',''),('Ganesh Chathurthi 2025 Glimpses',2760,3360,[43],'2025',''),('Inauguration Prathibha Prakashini (Talent Time) 2025',3360,4350,[],'2025',''),('Ramayana Month Fancy Dress 2025',4350,4670,[],'2025',''),('Health and Wellness Club activities 2025',4670,5330,[],'2025',''),('Clubs in Action 2025',5330,5660,[],'2025',''),('Student Council Election 2025',5660,6660,[],'2025',''),('Merit Day 2025',6660,7350,[],'2025',''),('NCC Enrollment CV Thrissur 2025',7350,7660,[],'2025',''),('Chinmaya Vidyalaya Model United Nations',7660,9330,[44,45],'','21, 24 and 25 September · year not recorded'),('The 40th Annual Day Celebrations',9330,10350,[46],'2019','9 February 2019'),('Ruby Jubilee Grand Finale Inauguration Ceremony',10350,11030,[47],'','The same evening · as recorded'),('Ruby Jubilee Inauguration Ceremony',11030,11620,[48],'2018','30 July 2018'),('Chinmaya Vani newsletter',11620,12370,[49],'',''),('Purulia Chhau demonstration',12370,13330,[50,51],'',''),('Talk on Cyber Crime',13330,13750,[52],'2018','22 January 2018'),('Book Fair',13750,14400,[53],'2018','29–30 January 2018'),('Annual Day: 39th celebration',14400,15300,[54],'2018','14 February 2018'),('Magic Show',15300,16090,[55],'2017','9 November 2017'),('Talent Time 2017',16090,17090,[56,57],'2017','28 July 2017'),('Rubella Campaign',17090,17550,[58],'',''),('Manipuri Dance',17550,19000,[59],'2017','10 October 2017')]
starts=[1440,2060,2395,2700,3560,4325,4665,5325,5665,6665,7325,7690,9350,10320,11070,11620,12370,13320,13730,14385,15310,16055,17055,17510,19000]
for j,(t,s,e,ims,y,d) in enumerate(gs):G.append(record(1,len(G)+1,t,starts[j],starts[j+1],ims,'Event Gallery',y,d,extra=dict(gallery=True)))
# Player labels are 13.5pt, not report prose. Match by annotation rectangle and nearby player title.
for gi,vi in [(3,0),(4,1),(5,2),(6,3),(7,4),(8,5),(9,6),(10,7)]:
 c=checks[vi];v=dict(id=c['id'],url=c['url'],title=c['metadata']['title'],thumbnail=f'/images/highlights/video-{c["id"]}.webp',verified='YouTube oEmbed title and thumbnail returned HTTP 200; playback not exercised',sources=[])
 thumb=Path(f'tmp/highlights/video-{c["id"]}.jpg')
 if not thumb.exists():thumb=Path(f'tmp/highlights/{c["id"]}.jpg')
 if thumb.exists():Image.open(thumb).convert('RGB').save('public'+v['thumbnail'],quality=85)
 else:raise Exception(f'missing thumbnail {thumb}')
 for p in x[1]['pages']:
  for l in p['links']:
   if c['id'] in l.get('url',''):v['sources'].append(dict(file=x[1]['file'],page=p['page'],**l))
 G[gi]['videos']=[v];G[gi]['excerpt']=v['title']+' · video from the school channel.'
 G[gi]['sources'][0]['pages']=sorted(set(G[gi]['sources'][0]['pages']+[s['page'] for s in v['sources']]))
G[8]['publicNote']='The same video was also placed under “Evening Coaching Camp Inauguration” in the source. Its player title and the school’s YouTube title identify it as Student Council Election 2025.'
G[8]['aliases']=['evening-coaching-camp-inauguration'];G[8]['notes']=[G[8]['publicNote']]
G[12]['related']=[dict(title=G[13]['title'],href='/campus-life?story='+G[13]['slug']+'#event-gallery')]
G[13]['related']=[dict(title=G[12]['title'],href='/campus-life?story='+G[12]['slug']+'#event-gallery')]
# Preserve raw descriptions and unmodified extraction alongside every editorial summary.
Path('reference/highlights/inventory.json').write_text(json.dumps(dict(achievements=A,gallery=G),ensure_ascii=False,indent=2),encoding='utf8')
Path('reference/highlights/text-audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2),encoding='utf8')
pageaudit=[]
for ix,d in enumerate(x):
 for p in d['pages']:
  refs=[r['id'] for r in (A if ix==0 else G) if p['page'] in r['sources'][0]['pages']]
  pageaudit.append(dict(file=d['file'],page=p['page'],records=refs,images=[im['digest'] for im in photos if im['fileIndex']==ix and im['page']==p['page']],videoAnnotations=[l for l in p['links'] if 'youtu' in l.get('url','')],disposition='content inventoried' if refs else 'section introduction / repeated print chrome and footer only'))
Path('reference/highlights/page-audit.json').write_text(json.dumps(pageaudit,ensure_ascii=False,indent=2),encoding='utf8')
Path('src/content/achievements.json').write_text(json.dumps(A,ensure_ascii=False,indent=2),encoding='utf8')
cp=Path('src/content/campusLife.json');old=json.loads(cp.read_text(encoding='utf8'));old=[r for r in old if not r.get('gallery')];cp.write_text(json.dumps(old+G,ensure_ascii=False,indent=2),encoding='utf8')
print('Achievements',len(A),'images',sum(len(r['images']) for r in A),'Gallery',len(G),'photos',sum(len(r['images']) for r in G),'videos',sum(len(r['videos']) for r in G))
