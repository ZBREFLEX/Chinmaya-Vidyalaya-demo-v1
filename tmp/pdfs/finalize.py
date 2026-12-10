from pathlib import Path
import json, re
root=Path(__file__).resolve().parents[2]
p=root/'src/pages/About/About.jsx'
s=p.read_text(encoding='utf-8').replace('<Directory records={filteredStaff} />','<div className="screen-staff"><Directory records={filteredStaff} /></div><div className="print-staff"><Directory records={content.staff} /></div>')
p.write_text(s,encoding='utf-8')
d=json.loads((root/'src/content/about.json').read_text(encoding='utf-8'))
def norm(s): return re.sub(r'\s+', ' ',s).strip()
story=norm(next((root/'tmp/pdfs').glob('clean-Chinmaya*.txt')).read_text(encoding='utf-8')).removeprefix('HISTORY Organization ').replace(' About the School ',' ')
assert story==norm(' '.join(p for section in d['story'] for p in section['paragraphs']))
principal=norm((root/'tmp/pdfs/clean-message from  principal.txt').read_text(encoding='utf-8')).removeprefix('MESSAGE FROM PRINCIPAL ')
assert principal==norm(' '.join(d['principal']))
vision=norm((root/'tmp/pdfs/clean-vision.txt').read_text(encoding='utf-8')).removeprefix('VISION ')
for text in d['vision']['introduction']+d['vision']['aims']+d['vision']['programme']:
    assert norm(text) in vision, text
for pillar in d['vision']['pillars']:
    assert norm(pillar['intro']) in vision
    for part in pillar['parts']: assert norm(part['text']) in vision
rule_source=norm((root/'tmp/pdfs/clean-rules and regulation.txt').read_text(encoding='utf-8'))
for group in d['rules']:
    for item in group['items']: assert norm(item) in rule_source, item
for source, records in [('administration',d['leaders']+d['departments']),('staff',d['staff'])]:
    original=norm((root/f'tmp/pdfs/clean-{source}.txt').read_text(encoding='utf-8'))
    for record in records:
        assert record['name'] in original and record['role'] in original, record
assert len(d['departments'])==19 and len(d['staff'])==17
print('PASS source comparison: complete history and principal message, every vision paragraph and pillar, all policy items, and all directory records.')
