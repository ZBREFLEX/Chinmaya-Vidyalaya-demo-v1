import urllib.request,json,concurrent.futures
from pathlib import Path
from PIL import Image,ImageDraw
ids=['NKOJD47BbDA','khcuHdAg3pg','i1qg6TpOWiE','zjqn6pP6Pxg','31fWKklF1R0','XRMB6tqV1W8','a8QZ4K4YSzg','Icta-wYPNnE']
def check(id):
 url='https://www.youtube.com/watch?v='+id;r={'id':id,'url':url}
 for label,endpoint in [('metadata','https://www.youtube.com/oembed?format=json&url='+url),('thumbnail','https://i.ytimg.com/vi/'+id+'/hqdefault.jpg')]:
  try:
   with urllib.request.urlopen(urllib.request.Request(endpoint,headers={'User-Agent':'Mozilla/5.0'}),timeout=20) as response:
    data=response.read();r[label+'Status']=response.status
    if label=='metadata':r['metadata']=json.loads(data)
    else:Path('tmp/highlights/video-'+id+'.jpg').write_bytes(data)
  except Exception as e:r[label+'Error']=str(e)
 return r
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as p:rows=list(p.map(check,ids))
Path('reference/highlights/video-checks.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(rows,indent=2))
sheet=Image.new('RGB',(1200,560),'white');draw=ImageDraw.Draw(sheet)
for i,id in enumerate(ids):
 path=Path('tmp/highlights/video-'+id+'.jpg')
 if path.exists():
  im=Image.open(path);im.thumbnail((290,230));xx=i%4*300;yy=i//4*280;sheet.paste(im,(xx,yy+25));draw.text((xx+5,yy+5),id,fill='black')
sheet.save('tmp/highlights/video-sheet.jpg')
