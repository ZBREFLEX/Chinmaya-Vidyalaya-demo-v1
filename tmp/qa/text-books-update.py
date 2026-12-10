from pathlib import Path
p=Path('src/pages/CBSE/MandatoryDisclosure.jsx')
s=p.read_text(encoding='utf-8').replace("{isDeclaration ? 'Read the school’s declarations", "{isTextBooks ? 'Browse the school’s textbook list for the academic year 2025–2026, or visit the CBSE Academic website for the linked curriculum. View the original book list below or download a copy.' : isDeclaration ? 'Read the school’s declarations")
s=s.replace("{isDeclaration ? 'The PDFs on this page", "{isTextBooks ? 'The textbook PDF is the school’s supplied 2025–2026 list. Curriculum resources open on the official CBSE Academic website.' : isDeclaration ? 'The PDFs on this page")
s=s.replace("isDeclaration ? `tel:", "isDeclaration || isTextBooks ? `tel:").replace("{isDeclaration ? schoolPhone", "{isDeclaration || isTextBooks ? schoolPhone")
p.write_text(s,encoding='utf-8')
p=Path('src/components/layout/Navbar.jsx')
s=p.read_text(encoding='utf-8').replace("'Text Books': '/cbse/declarations?doc=text-books-2025-2026'", "'Text Books': '/cbse/text-books'")
p.write_text(s,encoding='utf-8')
import shutil
shutil.copy2(next(Path('C:/Users/Anuroop/Downloads').glob('Chinmaya Vidayalam*.pdf')), 'reference/declarations/old-website-text-books.pdf')
