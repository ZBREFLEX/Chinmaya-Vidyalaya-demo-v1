from pathlib import Path
import hashlib,json,shutil
downloads=Path('C:/Users/Anuroop/Downloads')
dest=Path('public/CBSE files/declarations');dest.mkdir(parents=True,exist_ok=True)
entries=[
 ('no-homework-classes-1-2','No Homework for Classes I & II','NoHome_Workforclasses1and2.pdf','School Declarations','Declaration dated 1 June 2025 stating that no homework is assigned to Classes I and II, and alternatives to homework are implemented for Classes III–VIII.'),
 ('single-shift','Vidyalaya Functioning in a Single Shift','Schoolis_runningin_asingleshift.pdf','School Declarations','Declaration dated 1 June 2025 that the Vidyalaya functions in one shift, from 08:30 AM to 03:00 PM.'),
 ('text-books-2025-2026','List of Text Books 2025–2026','List-of-Text-Books-2025-2026.pdf','Text Books','The school’s subject-wise textbook list for Classes I–XII for the academic year 2025–2026.'),
 ('no-animals-practicals','No Animals Used for Practical Purposes','Declaration-No-Animal-used-Practical-Purposes.pdf','School Declarations','Declaration dated 1 June 2025 that no animal is used for science practical purposes, with reference to CBSE Circular No. 03/2013.')]
records=[]
for number,(id,title,name,category,description) in enumerate(entries,1):
 data=(downloads/name).read_bytes();shutil.copy2(downloads/name,dest/name)
 size=len(data);label=f'{size/1024/1024:.2f} MB' if size>=1024*1024 else f'{round(size/1024)} KB'
 records.append(dict(id=id,number=number,title=title,category=category,fileName=name,fileUrl='/CBSE%20files/declarations/'+name,downloadName=name,fileSize=label,description=description,sourceUrl='https://chinmayavidyalaya.org/assets/img/pdf/'+name,sha256=hashlib.sha256(data).hexdigest()))
Path('src/content/cbseDeclarations.js').write_text('export const declarationDocuments = '+json.dumps(records,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
ref=Path('reference/declarations');ref.mkdir(parents=True,exist_ok=True)
shutil.copy2(next(downloads.glob('Chinmaya Vidayalam*.pdf')),ref/'old-website-declarations.pdf')
print('Copied four originals without modification.')
