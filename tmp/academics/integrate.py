from pathlib import Path
import json
p=Path('src/App.jsx');s=p.read_text(encoding='utf8').replace("import Incampus from './pages/Incampus/Incampus';","import Incampus from './pages/Incampus/Incampus';\nimport Academics from './pages/Academics/Academics';")
s=s.replace("const pageMetadata = {","const pageMetadata = {\n  academics: { title: 'Academics | Chinmaya Vidyalaya Kolazhy', description: 'Explore our curriculum, senior secondary subject choices, assessment, question papers and examination results archive.' },")
s=s.replace("const currentPage = window.location.pathname === '/incampus' ? 'incampus' : 'home';","const currentPage = /^\\/academics\\/?$/.test(window.location.pathname) ? 'academics' : window.location.pathname === '/incampus' ? 'incampus' : 'home';")
s=s.replace("{currentPage === 'incampus' ? <Incampus /> : <Home />}","{currentPage === 'academics' ? <Academics /> : currentPage === 'incampus' ? <Incampus /> : <Home />}")
p.write_text(s,encoding='utf8')
p=Path('src/components/layout/Navbar.jsx');s=p.read_text(encoding='utf8');s=s.replace("import { campusSectionHref }", "import { academicSections } from '../../content/academicsModel';\nimport { campusSectionHref }")
s=s.replace("{ label: 'Academics', items: ['Curriculum', 'Primary School', 'Secondary School', 'Faculty'] }", "{ label: 'Academics', items: academicSections.map(([, label]) => label) }")
s=s.replace("const campusLinks =", "const academicLinks = Object.fromEntries(academicSections.map(([id, label]) => [label, id]));\nconst campusLinks =")
s=s.replace("label === 'About' || label === 'Incampus'", "label === 'About' || label === 'Incampus' || label === 'Academics'")
s=s.replace("href={label === 'Incampus' ? '/incampus' : homeLink('#about')}", "href={label === 'Academics' ? '/academics' : label === 'Incampus' ? '/incampus' : homeLink('#about')}")
s=s.replace("aria-current={label === 'Incampus' ?", "aria-current={label === 'Academics' ? currentPage === 'academics' ? 'page' : undefined : label === 'Incampus' ?")
s=s.replace("{campusLinks[item] ?", "{academicLinks[item] ? <a className=\"nav-dropdown__item\" href={`/academics#${academicLinks[item]}`} onClick={() => { setOpenDropdown(null); setMenuOpen(false); }}>{item}<span aria-hidden=\"true\">?</span></a> : campusLinks[item] ?")
p.write_text(s,encoding='utf8')
p=Path('src/components/layout/Footer.jsx');s=p.read_text(encoding='utf8').replace("['Kindergarten', '#kindergarten'],", "['Kindergarten', '#kindergarten'], ['Academics', '/academics'],");p.write_text(s,encoding='utf8')
p=Path('src/pages/Academics/Academics.jsx');s=p.read_text(encoding='utf8').replace('categories, academicSections, defaultState', 'categories, defaultState');p.write_text(s,encoding='utf8')
p=Path('src/content/academics.json');d=json.loads(p.read_text(encoding='utf8'))
for r in d['results']:
 if r['name']=='HRIDWICK REMAN' and r['category']=='class-x':r['year']='2020-2021';r['sourceYear']='2020-\n2021'
 if r['name']=='REVATHY. S.':r['year']='2001-2002';r['sourceYear']='2001-\n2002'
checks=json.load(open('reference/academics/link-checks.json',encoding='utf8'))
for r in d['resources']:r['unavailable']=any(c['url']==r['url'] and 'error' in c for c in checks)
p.write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf8')
