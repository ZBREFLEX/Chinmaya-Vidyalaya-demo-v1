from pathlib import Path
p=Path('src/pages/About/About.jsx')
s=p.read_text(encoding='utf-8').replace('<span>0{index + 1}</span>{title}<span aria-hidden="true">↗</span>', '<span>0{index + 1}</span><span className="pillar-title">{title}</span><span aria-hidden="true">↗</span>')
p.write_text(s,encoding='utf-8')
