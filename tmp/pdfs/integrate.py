from pathlib import Path
import json
root=Path(__file__).resolve().parents[2]
p=root/'src/components/Home/HomeSections.jsx'
s=p.read_text(encoding='utf-8')
footer=s[s.index('    <footer'):s.index('</footer>')+9]
footer=footer.replace("['Home', '#main']", "['Home', '/']").replace("['About', '#about']", "['About', '/about']")
for section in ['kindergarten','campus-life','achievements','admissions']:
    footer=footer.replace("'#"+section+"'", "'/#"+section+"'")
(root/'src/components/layout/Footer.jsx').write_text("import logo from '../../assets/images/chinmaya-logo.jpg';\nimport '../Home/HomeSections.css';\nconst currentYear = new Date().getFullYear();\nexport default function Footer() { return (\n"+footer+"\n); }\n",encoding='utf-8')
s=s.replace("import logo from '../../assets/images/chinmaya-logo.jpg';", "import Footer from '../layout/Footer';").replace('const currentYear = new Date().getFullYear();\n','').replace(s[s.index('    <footer'):s.index('</footer>')+9],'<Footer />').replace('href="#our-values">About Chinmaya Vidyalaya','href="/about">About Chinmaya Vidyalaya')
p.write_text(s,encoding='utf-8')
p=root/'src/components/layout/Navbar.jsx'
s=p.read_text(encoding='utf-8')
s=s.replace("items: ['Our Story', 'Vision & Values', \"Principal’s Message\", 'Management']", "items: ['About Chinmaya', 'Our Story', 'Motto', 'Vision & Values', \"Principal’s Message\", 'Management', 'Administration', 'Staff', 'Rules & Regulation']")
s=s.replace("'Our Story': '#about', 'Vision & Values': '#our-values',", "'About Chinmaya': '/about', 'Our Story': '/about#story', 'Motto': '/about#motto', 'Vision & Values': '/about#vision', \"Principal’s Message\": '/about#principal', 'Management': '/about#management', 'Administration': '/about#administration', 'Staff': '/about#staff', 'Rules & Regulation': '/about#rules',")
for section in ['kindergarten','campus-life','achievements','admissions']:
    s=s.replace("'#"+section+"'", "'/#"+section+"'")
s=s.replace('href="/" aria-current="page"', 'href="/" aria-current={window.location.pathname === "/" ? "page" : undefined}')
s=s.replace('href="#contact"', 'href="/#contact"')
p.write_text(s,encoding='utf-8')
data=json.loads((root/'src/content/about.json').read_text(encoding='utf-8'))
data['committee']=[
 ['DR. G MUKUNDAN','Chairman (Academic Council)'],['CA (DR.) V VENUGOPAL','Director of Education'],['Smt. USHAKUMARI P','Member Secretary; Principal, Chinmaya Vidyalaya, Thrissur 680 010.'],['Shri. JAYARAM P R','Parent Member'],['Smt. JYOTHY ANUP','Parent Member'],['Smt. JISHA K','Parent Member'],['Smt. ASHA P','Teacher Member'],['Smt. RANJINI VENUGOPAL','Teacher Member'],['Smt. PREETHA MENON','Educationalist'],['Smt. SHOBA MENON','Educationalist'],['H H SWAMI GABHEERANANDA','Member; Acharya, Chinmaya Mission, Thrissur'],['ADV. C P SREEPRASAD','Member; Trustee'],['Dr. V RAMANKUTTY','Member; Trustee'],['Shri. P RADHAKRISHNAN','Member; Chief Executive, CMECT, Thrissur – 680 020.'],['Shri. SANTHOSH CHALAKKAL GEORGE','Member'],['Shri. SASIDHARA MENON','Member; Trustee Treasurer, CMECT, Thrissur – 680 020.'],['PRINCIPAL, Jawahar Navodaya Vidyalaya, Mayannur, Thrissur - 679105','Member'],['PRINCIPAL, Kendriya Vidyalaya, Thrissur.','Member'],['Smt. LATHA E T','Member; Vice Principal, Chinmaya Vidyalaya, Thrissur 680 010.'],['Smt. SUNITHA A','Member; Deputy Chief Executive, CMECT, Thrissur – 680 020.']]
data['committee']=[{'name':n,'role':r} for n,r in data['committee']]
data['milestones']=[['1979','A humble beginning','The Vidyalaya begins its journey in Kolazhy.'],['1990','A secondary school','The Vidyalaya becomes a full-fledged secondary school.'],['1991','The next chapter','Senior Secondary classes begin.'],['2006','Growing greener','The OISCA International herbal garden project begins on campus.'],['December 2009','A quality milestone','The source records ISO 9001:2008 recognition in December 2009. This is a historical milestone.']]
data['rules'][2]['additionalImage']='/images/about/uniform-1-alternate.png'
data['notes']={'vision':'Historical source text: the garden target below was set for the end of 2018. It is retained as part of the school’s recorded vision.', 'uniform':'The source says “Black shoes season” for Girls, Classes VIII–XII. This wording is retained; please contact the school for clarification.', 'staff':'The source spells Smt. Lakshmi C.’s role “Coordinatorr”; the spelling is retained pending school confirmation.'}
(root/'src/content/about.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
import pymupdf
doc=pymupdf.open(root/'reference/about/rules and regulation.pdf')
pymupdf.Pixmap(doc,doc[5].get_images()[0][0]).save(str(root/'public/images/about/uniform-1-alternate.png'))
