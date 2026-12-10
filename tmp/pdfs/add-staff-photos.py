from pathlib import Path
import json
root=Path(__file__).resolve().parents[2]
p=root/'src/content/about.json'
d=json.loads(p.read_text(encoding='utf-8'))
d['staffPhotos']={
 'staff':{'src':'/images/about/teaching-staff-group.png','alt':'Chinmaya Vidyalaya staff gathered for a group photograph in the school hall','caption':'Our staff','width':1118,'height':450},
 'nonTeaching':{'src':'/images/about/non-teaching-staff-group.png','alt':'Chinmaya Vidyalaya non-teaching staff gathered for a group photograph outside a campus building','caption':'Our non-teaching staff','width':800,'height':400}
}
p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
p=root/'src/pages/About/About.jsx'
s=p.read_text(encoding='utf-8')
s=s.replace('Meet the non-teaching team supporting the everyday life of the Vidyalaya.</p>', 'Meet the people supporting learning and the everyday life of the Vidyalaya.</p><StaffPhoto photo={content.staffPhotos.staff} />')
s=s.replace('<h3 className="directory-heading">Non-teaching staff</h3>', '<h3 className="directory-heading">Non-teaching staff</h3><StaffPhoto photo={content.staffPhotos.nonTeaching} />')
p.write_text(s,encoding='utf-8')
p=root/'ABOUT_HANDOFF.md'
s=p.read_text(encoding='utf-8').replace('authentic principal portrait and six uniform images','authentic principal portrait, staff and non-teaching staff group photographs, and six uniform images')
s=s.replace('Teaching-staff pages in `staff.pdf` are blank;', 'The staff group photograph is included, but the teaching-staff directory pages in `staff.pdf` are blank;')
p.write_text(s,encoding='utf-8')
