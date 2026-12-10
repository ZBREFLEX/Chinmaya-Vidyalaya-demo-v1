from pathlib import Path
import pymupdf as fitz,json
root=Path('reference/verdant-view')
def extract(name,page,start,end):
 text=fitz.open(root/name)[page-1].get_text()
 text=text[text.index(start):];text=text[:text.index(end)]
 return ' '.join(text.split())
passages={
'vegetable-garden':extract('vegetable grarden.pdf',2,'The Vidyalaya hosts','Chinmaya Vidyalaya - Kolazhy.'),
'herbal-garden':extract('herbal garden.pdf',1,'Within the campus','\uf2be')+' '+extract('herbal garden.pdf',2,'these traditional herbs','Chinmaya Vidyalaya - Kolazhy.'),
'nakshathravanam':extract('nakshtharavanam.pdf',1,"'Nakshatravanam'",'\uf2be'),
}
(root/'source-passages.json').write_text(json.dumps(passages,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
