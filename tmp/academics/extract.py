import pymupdf as fitz,json,shutil
from pathlib import Path
from PIL import Image,ImageDraw
names=['CURRICULUM','SUBJECT COMBINATIONS OFFERED IN SENIOR SECONDARY','UNIFORM SYSTEM OF ASSESSMENT','Previous Year Question Papers','TRAINING PROGRAMMES','RESULTS ARCHIVE']
all=[]; thumbs=[]
for n in names:
 src=Path('C:/Users/Anuroop/Downloads')/(n+'.pdf'); dst=Path('reference/academics')/src.name
 shutil.copy2(src,dst); doc=fitz.open(dst); pages=[]
 for i,p in enumerate(doc):
  links=[{'uri':l.get('uri'),'rect':list(l['from']),'label':p.get_textbox(l['from'])} for l in p.get_links() if l.get('uri')]
  pages.append({'page':i+1,'text':p.get_text(),'links':links,'blocks':p.get_text('blocks')})
  f=Path('tmp/academics')/(n[:12].replace(' ','_')+str(i+1)+'.png');p.get_pixmap(matrix=fitz.Matrix(1.3,1.3)).save(f)
  im=Image.open(f).convert('RGB');im.thumbnail((300,430)); tile=Image.new('RGB',(330,460),'#ddd');tile.paste(im,(15,25));ImageDraw.Draw(tile).text((8,5),n[:22]+' '+str(i+1),fill='black');thumbs.append(tile)
 all.append({'file':n+'.pdf','pages':pages})
Path('reference/academics/extracted.json').write_text(json.dumps(all,ensure_ascii=False,indent=2),encoding='utf-8')
for k in range(0,len(thumbs),6):
 sheet=Image.new('RGB',(990,920),'white')
 for j,im in enumerate(thumbs[k:k+6]):sheet.paste(im,((j%3)*330,(j//3)*460))
 sheet.save('tmp/academics/sheet'+str(k//6)+'.png')
print('\n'.join(x['file']+': '+str(len(x['pages']))+' pages' for x in all))
Path('tmp/academics/text.txt').write_text('\n\n'.join(x['file']+'\n'+'\n'.join('PAGE '+str(p['page'])+'\n'+p['text']+'\nLINKS '+json.dumps(p['links']) for p in x['pages']) for x in all),encoding='utf-8')
