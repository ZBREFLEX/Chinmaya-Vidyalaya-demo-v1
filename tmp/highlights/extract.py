import pymupdf as f,json,shutil,hashlib
from pathlib import Path
from PIL import Image,ImageDraw
names=['ACHIEVEMENTS','EVENT GALLERY'];out=[]
for idx,name in enumerate(names):
 dst=Path('reference/highlights')/(name+'.pdf');shutil.copy2(Path('C:/Users/Anuroop/Downloads')/dst.name,dst);doc=f.open(dst);pages=[]
 for i,p in enumerate(doc):
  blocks=[]
  for b in p.get_text('dict')['blocks']:
   if b['type']==0:
    lines=[{'text':''.join(s['text'] for s in l['spans']),'size':max(s['size'] for s in l['spans']),'bbox':l['bbox']} for l in b['lines']];blocks.append({'bbox':b['bbox'],'text':'\n'.join(l['text'] for l in lines),'lines':lines})
  images=[]
  for im in p.get_images(full=True):
   data=doc.extract_image(im[0]);key=hashlib.sha256(data['image']).hexdigest()[:16];file=Path('tmp/highlights')/(key+'.'+data['ext']);file.write_bytes(data['image']);images.append({'xref':im[0],'width':im[2],'height':im[3],'digest':key,'file':str(file).replace('\\','/'),'rects':[list(r) for r in p.get_image_rects(im[0])]})
  links=[{'url':l['uri'],'rect':list(l['from']),'label':p.get_textbox(l['from'])} for l in p.get_links() if l.get('uri')]
  pages.append({'page':i+1,'text':p.get_text(),'blocks':blocks,'images':images,'links':links})
  p.get_pixmap(matrix=f.Matrix(1,1)).save(f'tmp/highlights/page-{idx}-{i+1}.png')
 out.append({'file':dst.name,'pages':pages});print(dst.name,len(pages))
 for start in range(0,len(pages),12):
  sheet=Image.new('RGB',(1000,1130),'#ddd');draw=ImageDraw.Draw(sheet)
  for j,p in enumerate(pages[start:start+12]):
   im=Image.open(f'tmp/highlights/page-{idx}-{p["page"]}.png');im.thumbnail((245,350));xx=j%4*250;yy=j//4*375;sheet.paste(im,(xx,yy+20));draw.text((xx+5,yy+3),f'{idx} / {p["page"]}',fill='black')
  sheet.save(f'tmp/highlights/sheet-{idx}-{start//12}.jpg')
Path('reference/highlights/extracted.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf8')
for idx,item in enumerate(out):
 Path(f'tmp/highlights/text-{idx}.txt').write_text('\n\n'.join('PAGE '+str(p['page'])+'\n'+p['text'] for p in item['pages']),encoding='utf8')
