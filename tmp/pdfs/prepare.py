import pathlib, re, json, shutil, urllib.request
import pymupdf as pdf
root = pathlib.Path(__file__).resolve().parents[2]
downloads = pathlib.Path('C:/Users/Anuroop/Downloads')
assets = root / 'public/images/about'
assets.mkdir(parents=True, exist_ok=True)
refs = root / 'reference/about'
refs.mkdir(parents=True, exist_ok=True)
paths = [downloads / (n+'.pdf') for n in ['administration','management','message from  principal','motto','rules and regulation','staff','vision']] + list(downloads.glob('Chinmaya Vidayalam*.pdf'))
clean = {}
for path in paths:
    shutil.copy2(path, refs/path.name)
    lines = []
    for page in pdf.open(path):
        for line in page.get_text().splitlines():
            if re.search(r'[\ue000-\uf8ff]', line) or line.startswith(('10/14/26', 'https://', 'Chinmaya Vidayalam', 'Online Fee', 'Mandatory Public', 'Admission 202', 'Powered By')) or re.fullmatch(r'\d+/\d+', line):
                continue
            lines.append(line.strip())
    text = '\n'.join(lines)
    text = text.split('Chinmaya Vidyalaya - Kolazhy.')[0].strip()
    clean[path.stem] = text
    (root/'tmp/pdfs'/('clean-'+path.stem+'.txt')).write_text(text, encoding='utf-8')
def flat(t): return re.sub(r'\s+', ' ', t).strip()
def paragraphs(t, starts):
    t=flat(t)
    positions = sorted(set([0]+[t.index(s) for s in starts]))+[len(t)]
    return [t[a:b].strip() for a,b in zip(positions,positions[1:]) if t[a:b].strip()]
history = clean[paths[-1].stem].removeprefix('HISTORY\n')
org, school = history.split('About the School')
story = [
 {'title':'Organisation & educational philosophy','paragraphs':paragraphs(org.removeprefix('Organization'),['In a growing child'])},
]
sp=paragraphs(school,['The Vidyalaya provides','The facilities include','The Vidyalaya has to its credit a number','The students can opt','The Vidyalaya has to its credit a sprawling'])
titles=['About the school','Holistic education & quality policy','Facilities & learning environment','Teacher development & school traditions','Streams & school hours','Gardening, clubs & community service']
story += [{'title':t,'paragraphs':[p]} for t,p in zip(titles,sp)]
v=clean['vision'].removeprefix('VISION\n')
intro, rest=v.split('Chinmaya Education Movement Aims\nand Objectives:')
aims, rest=rest.split('Chinmaya Vision Programme:')
programme, pillars=rest.split('The Chinmaya Vision Programme can be identified\nunder four heads')
pillars=re.split(r'\n[1-4]\. ', '\n'+pillars.strip())[1:]
pillar_data=[]
for p in pillars:
    title, body=p.split('\n',1)
    headings=['Physical Development','Mental Development','Intellectual Development','Spiritual Development'] if title=='Integrated Development' else []
    pieces=re.split('('+'|'.join(headings)+')',body) if headings else [body]
    pillar_data.append({'title':title,'intro':flat(pieces[0]),'parts':[{'title':pieces[i],'text':flat(pieces[i+1])} for i in range(1,len(pieces),2)]})
admin=clean['administration'].split('HEADS OF DEPARTMENT')
def pairs(t):
    lines=[l for l in t.splitlines() if l]
    return [{'role':lines[i],'name':lines[i+1]} for i in range(0,len(lines),2)]
leaders=pairs(admin[0].removeprefix('ADMINISTRATION\n'))
departments=pairs(admin[1])
staff=clean['staff'].split('NON-TEACHING STAFF')[1].splitlines()
staff=[l for l in staff if l]
staff=[{'name':staff[i],'role':staff[i+1]} for i in range(0,len(staff),2)]
rules=clean['rules and regulation'].removeprefix('RULES & REGULATIONS\n')
discipline, rest=rules.split('Admissions and Withdrawals')
admissions, uniforms=rest.split('UNIFORM')
def rules_list(t):
    # Each source bullet starts at these preserved sentence boundaries.
    return paragraphs(t, [s for s in ['The school uniform','Pupils must','Leave of absence','Students are not allowed to meet','Valuable jewellery','Pupils are themselves','Students are forbidden','Parents are requested not','Every student','Parents are requested to co-operate','Parents who seek','Parents who wish','It is mandatory','Parents are requested to read','Politeness and courtesy','Parents/Guardians','Only English','No pupil','Parents and Guardians','The School reserves','Parents should check','Parents are requested to see that this','Students will not be permitted','Boys shall not wear','Pupils coming','New pupils','Transfer Certificate will be issued','Transfer Certificate will be given',"A month's notice",'Entrusting a pupil'] if s in t])
rule_data=[{'title':'School Discipline','items':rules_list(discipline.removeprefix('School Discipline'))},{'title':'Admissions and Withdrawals','items':rules_list(admissions)}]
groups=re.split(r'\n(GIRLS|BOYS)\n', '\n'+uniforms.strip())
labels=['Girls: LKG, UKG, Classes I–V','Girls: Classes VI–VII','Girls: Classes VIII–XII','Boys: LKG, UKG, Classes I–VII','Boys: Classes VIII–XII']
for i,label in enumerate(labels):
    body=groups[i*2+2].splitlines()[1:]
    # Wrapped policy lines are joined, while each original instruction remains a list item.
    items=[]
    for line in body:
        if not line: continue
        if line.startswith(('school campus.', 'Grey full trousers', 'Blue shirt', 'White coloured', 'Low-waist', 'Grey half', 'Black sandals')):
            if line=='school campus.': items[-1]+=' '+line; continue
        if line=='No belt' or line=='Belt' or line.startswith(('Frock','Badge','Short','Black','Blue','Grey','Salwar','Shirt','Low-waist','White')): items.append(line)
        elif items: items[-1]+=' '+line
        else: items.append(line)
    rule_data.append({'title':label,'items':items,'image':f'/images/about/uniform-{i+1}.png'})
principal=clean['message from  principal'].removeprefix('MESSAGE FROM PRINCIPAL\n')
message=paragraphs(principal,['Hari Om!','A school','Today,','At our Vidyalaya','As Pujya','Let us','With warm regards,'])
for name,pages in [('message from  principal',[0]),('rules and regulation',[6,7,9,10,12])]:
    doc=pdf.open(downloads/(name+'.pdf'))
    for i,page_num in enumerate(pages):
        page=doc[page_num]
        img=page.get_images()[0]
        pix=pdf.Pixmap(doc,img[0])
        pix.save(str(assets/('principal.png' if name.startswith('message') else f'uniform-{i+1}.png')))
data={'story':story,'vision':{'introduction':paragraphs(intro,['Our school curriculum','We aim','Children are exposed','Our children learn']),'aims':paragraphs(aims,['To offer','To mould','To give']),'programme':paragraphs(programme,['Yathaa','If man','Chinmaya Vision Programme (CVP)','Chinmaya Vision Programme is','The child']),'pillars':pillar_data},'principal':message,'leaders':leaders,'departments':departments,'staff':staff,'rules':rule_data,'managementUrl':'https://chinmayavidyalaya.org/assets/img/pdf/MANAGEMENT_COMMITTEE-2023-24.pdf'}
(root/'src/content').mkdir(exist_ok=True)
(root/'src/content/about.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
print('Prepared content:',[(k,len(v)) for k,v in data.items() if isinstance(v,list)])
