import pymupdf as fitz,json
from pathlib import Path
root=Path('reference/infrastructure')

def passage(file,page,start,end):
 text=fitz.open(root/file)[page-1].get_text()
 text=text[text.index(start):]
 text=text[:text.index(end)]
 return ' '.join(text.split())
records={
'kg-block':[passage('balakrishna.pdf',1,'Chinmaya Balkrishna is','\uf2be')+' '+passage('balakrishna.pdf',2,'children and develop','Chinmaya Vidyalaya - Kolazhy.')],
'main-block':[passage('main block.pdf',1,'It consists','\uf2be'),passage('main block.pdf',2,'A fully equipped','Chinmaya Vidyalaya - Kolazhy.')],
'saraswathy-temple':[passage('temple.pdf',2,'The Vidyalaya is','Goddess Saraswathi.')+' Goddess Saraswathi.'],
'golden-jubilee-block':[],
'chinmaya-balaniketan':[passage('CHINMAYA BALANIKETAN.pdf',1,'Chinmaya Balaniketan is','\uf2be'),passage('CHINMAYA BALANIKETAN.pdf',2,'Accommodation is','Chinmaya Vidyalaya - Kolazhy.')],
'parking-area':[],
'chinmaya-vishram':[passage('vishram.pdf',2,'A comfortable guest house','Chinmaya Vidyalaya - Kolazhy.')],
'chinmaya-saket':[passage('Chinmaya Vidayalam Kolazhy - Thrissur _ www.chinmayavidyalaya.org _ CBSE Schhol Thrissur, Kerala.pdf',1,'A quaint residential place','Chinmaya Vidyalaya - Kolazhy.')],
'chinmaya-darshan':[passage('darshan.pdf',1,'CHINMAYA DARSHANA','\uf2be')+' '+passage('darshan.pdf',2,'aesthetic presentation','Chinmaya Vidyalaya - Kolazhy.')]
}
(root/'source-passages.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(records,ensure_ascii=True,indent=2))
