from pathlib import Path
from shutil import copy2
import pymupdf as fitz
from PIL import Image,ImageDraw
root=Path('reference/facilities');root.mkdir(parents=True,exist_ok=True)
out=Path('tmp/facilities');out.mkdir(parents=True,exist_ok=True)
names=['LIBRARY.pdf','LABORATORIES.pdf','Chinmaya Vidayalam Kolazhy - Thrissur _ www.chinmayavidyalaya.org _ CBSE Schhol Thrissur, Kerala.pdf','DIGITAL CLASSROOMS.pdf','PLAYGROUND.pdf','BASKETBALL COURT.pdf','BADMINTON COURT.pdf','SICK BAY.pdf','APAN MITHRA (FIRST AID).pdf','TRANSPORT FACILITY.pdf']
for i,name in enumerate(names):
 copy2(Path('C:/Users/Anuroop/Downloads')/name,root/name)
 doc=fitz.open(root/name);print('\nSOURCE',i,name,'PAGES',len(doc))
 for n,page in enumerate(doc):
  print('PAGE',n+1,page.get_text())
  print('LINKS',page.get_links())
  page.get_pixmap(matrix=fitz.Matrix(.8,.8)).save(out/f'page-{i}-{n}.png')
  for j,img in enumerate(page.get_images(full=True)):
   data=doc.extract_image(img[0]); print('IMAGE',j,'xref',img[0],data['width'],data['height'])
   (out/f'photo-{i}-{n}-{j}.{data["ext"]}').write_bytes(data['image'])
for kind,paths,cols,w,h in [('pages',sorted(out.glob('page-*.png')),5,250,365),('photos',sorted(out.glob('photo-*')),4,300,240)]:
 sheet=Image.new('RGB',(cols*w,((len(paths)+cols-1)//cols)*h),'#edf2f4');draw=ImageDraw.Draw(sheet)
 for i,p in enumerate(paths):
  im=Image.open(p);im.thumbnail((w-12,h-25));x=i%cols*w;y=i//cols*h;sheet.paste(im,(x+(w-im.width)//2,y+23));draw.text((x+5,y+5),p.name,fill='black')
 sheet.save(out/f'{kind}-sheet.jpg')
