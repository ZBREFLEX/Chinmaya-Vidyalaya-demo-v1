import fitz
from pathlib import Path
from shutil import copy2
names=['darshan.pdf','Chinmaya Vidayalam Kolazhy - Thrissur _ www.chinmayavidyalaya.org _ CBSE Schhol Thrissur, Kerala.pdf','vishram.pdf','shed.pdf','CHINMAYA BALANIKETAN.pdf','golden jjublee block.pdf','main block.pdf','balakrishna.pdf','temple.pdf']
archive=Path('reference/infrastructure');archive.mkdir(parents=True,exist_ok=True)
out=Path('tmp/infrastructure');out.mkdir(parents=True,exist_ok=True)
for i,name in enumerate(names):
 p=Path('C:/Users/Anuroop/Downloads')/name
 copy2(p,archive/name)
 doc=fitz.open(p)
 print('\nSOURCE',i,name,'PAGES',len(doc))
 for n,page in enumerate(doc):
  print('PAGE',n+1,page.get_text())
  page.get_pixmap(matrix=fitz.Matrix(0.7,0.7)).save(out/f'{i}-{n}.png')
  for j,img in enumerate(page.get_images(full=True)):
   x=img[0]; data=doc.extract_image(x)
   print('IMAGE',n,j,'xref',x,data['width'],data['height'])
   (out/f'{i}-{n}-{j}.{data["ext"]}').write_bytes(data['image'])
