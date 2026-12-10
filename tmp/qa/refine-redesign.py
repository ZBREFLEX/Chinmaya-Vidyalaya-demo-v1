from pathlib import Path
root=Path(__file__).resolve().parents[2]
p=root/'src/pages/About/About.jsx'
s=p.read_text(encoding='utf-8')
s=s.replace('<div className="print-directory"><Directory records={item.records} /></div>', '<div className="print-directory"><Directory records={item.records} print /></div>')
start=s.index('<Disclosure id="principal-message"')
end=s.index('</p>',s.index('<p className="principal-excerpt">',start))+4
old=s[start:end]
letter=old[:old.index('<p className="principal-excerpt">')]
excerpt=old[old.index('<p className="principal-excerpt">'):]
s=s[:start]+'<div className="principal-reading">'+excerpt+letter+'</div>'+s[end:]
start=s.index('<figure><img src={content.staffPhotos.staff.src}')
end=s.index('</figure>',start)+9
s=s[:start]+'''<div className="motto-gesture" aria-hidden="true"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="15" /><path d="M40 4v12m0 48v12M4 40h12m48 0h12M14 14l9 9m34 34 9 9M14 66l9-9m34-34 9-9" /></svg><span>Learning.<br />Growing.<br />Together.</span></div>'''+s[end:]
p.write_text(s,encoding='utf-8')
