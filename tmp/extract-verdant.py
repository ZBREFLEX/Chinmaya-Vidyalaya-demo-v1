from pathlib import Path
from shutil import copy2
import pymupdf as fitz
from PIL import Image,ImageDraw
archive=Path('reference/verdant-view');archive.mkdir(parents=True,exist_ok=True)
out=Path('tmp/verdant-view');out.mkdir(parents=True,exist_ok=True)
for i,name in enumerate(['vegetable grarden.pdf','herbal garden.pdf','nakshtharavanam.pdf']):
 copy2(Path('C:/Users/Anuroop/Downloads')/name,archive/name)
 doc=fitz.open(archive/name)
 print('SOURCE',i,name,'PAGES',len(doc))
 for n,page in enumerate(doc):
  print('PAGE',n+1,page.get_text())
  page.get_pixmap(matrix=fitz.Matrix(.9,.9)).save(out/f'page-{i}-{n}.png')
  for j,item in enumerate(page.get_images(full=True)):
   data=doc.extract_image(item[0]); print('IMAGE',j,'xref',item[0],data['width'],data['height'])
   (out/f'photo-{i}-{n}-{j}.{data["ext"]}').write_bytes(data['image'])
for kind,paths,cols,w,h in [('pages',sorted(out.glob('page-*.png')),4,260,380),('photos',sorted(out.glob('photo-*')),3,330,245)]:
 sheet=Image.new('RGB',(cols*w,((len(paths)+cols-1)//cols)*h),'#edf2f4');d=ImageDraw.Draw(sheet)
 for i,p in enumerate(paths):
  im=Image.open(p);im.thumbnail((w-12,h-25));x=i%cols*w;y=i//cols*h;sheet.paste(im,(x+(w-im.width)//2,y+23));d.text((x+5,y+5),p.name,fill='black')
 sheet.save(out/f'{kind}-sheet.jpg')
