from pathlib import Path
import pymupdf as fitz
for i,name in enumerate(['LIBRARY.pdf','LABORATORIES.pdf','Chinmaya Vidayalam Kolazhy - Thrissur _ www.chinmayavidyalaya.org _ CBSE Schhol Thrissur, Kerala.pdf','DIGITAL CLASSROOMS.pdf','PLAYGROUND.pdf','BASKETBALL COURT.pdf','BADMINTON COURT.pdf','SICK BAY.pdf','APAN MITHRA (FIRST AID).pdf','TRANSPORT FACILITY.pdf']):
 d=fitz.open(Path('reference/facilities')/name);print('\nSOURCE',i,name,len(d))
 for n,p in enumerate(d):
  text=p.get_text(); text=text.split('Chinmaya Vidyalaya - Kolazhy.')[0].split(chr(0xf2be))[0]
  print('PAGE',n+1,text)
  for j,im in enumerate(p.get_images(full=True)):
   data=d.extract_image(im[0]);print('IMG',j,im[0],data['width'],data['height'])
  if i==3:print('VIDEO-LINK-CANDIDATES',[x for x in p.get_links() if any(z in x.get('uri','').lower() for z in ['youtu','video','vimeo','mp4'])])
