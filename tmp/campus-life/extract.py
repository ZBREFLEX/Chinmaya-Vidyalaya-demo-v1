import pymupdf as f,json,shutil,hashlib
from pathlib import Path
from PIL import Image,ImageDraw
names=['SERVICE TO SOCIETY','Celebrations','Observations','COMPETITIONS','CO-SCHOLASTIC','HOUSES & CLUBS','SCOUTS AND GUIDES','CUBS AND BULBULS']
all=[];imagelist=[]
for idx,n in enumerate(names):
 src=Path('C:/Users/Anuroop/Downloads')/(n+'.pdf');dst=Path('reference/campus-life')/src.name;shutil.copy2(src,dst);doc=f.open(dst);pages=[]
 for i,p in enumerate(doc):
  blocks=[]
  for b in p.get_text('dict')['blocks']:
   if b['type']==0:
    lines=[{'text':''.join(s['text'] for s in line['spans']),'size':max(s['size'] for s in line['spans']),'font':line['spans'][0]['font'],'bbox':line['bbox']} for line in b['lines']]
    blocks.append({'bbox':b['bbox'],'text':'\n'.join(l['text'] for l in lines),'lines':lines})
  images=[]
  for im in p.get_images(full=True):
   xref,w,h=im[0],im[2],im[3];data=doc.extract_image(xref);digest=hashlib.sha256(data['image']).hexdigest()[:16];file=Path('tmp/campus-life')/(digest+'.'+data['ext'])
   if not file.exists():file.write_bytes(data['image'])
   images.append({'xref':xref,'width':w,'height':h,'digest':digest,'file':str(file).replace('\\','/'),'rects':[list(r) for r in p.get_image_rects(xref)]})
  pages.append({'page':i+1,'width':p.rect.width,'height':p.rect.height,'text':p.get_text(),'blocks':blocks,'images':images})
  pix=p.get_pixmap(matrix=f.Matrix(.8,.8));pix.save(f'tmp/campus-life/page-{idx}-{i+1}.png')
 all.append({'file':n+'.pdf','pages':pages});print(n,len(pages))
Path('reference/campus-life/extracted.json').write_text(json.dumps(all,ensure_ascii=False,indent=2),encoding='utf8')
for idx,item in enumerate(all):
 Path(f'tmp/campus-life/text-{idx}.txt').write_text('\n\n'.join('PAGE '+str(p['page'])+'\n'+p['text'] for p in item['pages']),encoding='utf8')
 for start in range(0,len(item['pages']),12):
  sheet=Image.new('RGB',(1000,1130),'#ddd');draw=ImageDraw.Draw(sheet)
  for j,page in enumerate(item['pages'][start:start+12]):
   im=Image.open(f'tmp/campus-life/page-{idx}-{page["page"]}.png');im.thumbnail((245,350));xx=(j%4)*250;yy=(j//4)*375;sheet.paste(im,(xx,yy+20));draw.text((xx+5,yy+3),str(idx)+' / '+str(page['page']),fill='black')
  sheet.save(f'tmp/campus-life/sheet-{idx}-{start//12}.jpg')
