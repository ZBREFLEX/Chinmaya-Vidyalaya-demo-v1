from pathlib import Path
p=Path('src/components/Home/HomeSections.jsx')
s=p.read_text(encoding='utf-8').replace("import Footer from '../layout/Footer';", "import About from '../../pages/About/About';")
s=s.replace('id="about" aria-labelledby="approach-title"', 'id="our-approach" aria-labelledby="approach-title"')
s=s.replace('href="/about"', 'href="#about"')
s=s.replace('    <section className="admissions section-shell"', '    <About />\n\n    <section className="admissions section-shell"')
s=s.replace('<Footer />','')
p.write_text(s,encoding='utf-8')
p=Path('src/pages/About/About.jsx')
s=p.read_text(encoding='utf-8').replace("import Footer from '../../components/layout/Footer';\n",'')
s=s.replace("    document.title = 'About Chinmaya | Chinmaya Vidyalaya Kolazhy';\n",'')
s=s.replace('<main id="main" className="about-page" ref={page}>', '<section id="about" className="about-page" ref={page} aria-labelledby="about-title">')
s=s.replace('<h1><span className="opening-line">', '<h2 id="about-title"><span className="opening-line">').replace('</span></h1>','</span></h2>')
s=s.replace('<a href="/">Home</a>', '<a href="#home">Home</a>').replace('<span aria-current="page">About</span>', '<span aria-current="location">About</span>')
start=s.index('    <section className="about-closing container"')
end=s.index('</section>',start)+10
s=s[:start]+s[end:]
s=s.replace('</main><Footer />','</section>')
p.write_text(s,encoding='utf-8')
p=Path('src/pages/About/About.css')
s=p.read_text(encoding='utf-8').replace('.about-page h1 {', '.about-opening h2 {').replace('.about-opening h1 {', '.about-opening h2 {')
s=s.replace('.about-page { --header-offset:', '.about-page { scroll-margin-top: 110px; --header-offset:',1)
p.write_text(s,encoding='utf-8')
p=Path('src/components/layout/Navbar.jsx')
s=p.read_text(encoding='utf-8').replace("'/about'", "'#about'").replace("'/about#", "'#").replace("'/#", "'#")
s=s.replace('href="/about"', 'href="#about"').replace('href="/#contact"','href="#contact"').replace('href="/"','href="#home"')
s=s.replace('aria-current={window.location.pathname === "/" ? "page" : undefined}', 'aria-current={activeArea === \'home\' ? \'location\' : undefined} onClick={() => { setOpenDropdown(null); setMenuOpen(false); }}')
s=s.replace("aria-current={/^\\/about\\/?$/.test(window.location.pathname) ? 'page' : undefined}", "aria-current={activeArea === 'about' ? 'location' : undefined}")
s=s.replace("  const [menuOpen,", "  const [activeArea, setActiveArea] = useState('home');\n  const [menuOpen,")
insert='''
  useEffect(() => {
    let frame;
    const updateArea = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const about = document.getElementById('about').getBoundingClientRect();
        const threshold = header.current.getBoundingClientRect().bottom + 80;
        setActiveArea(about.top <= threshold && about.bottom > threshold ? 'about' : 'home');
      });
    };
    updateArea();
    window.addEventListener('scroll', updateArea, { passive: true });
    window.addEventListener('resize', updateArea);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', updateArea); window.removeEventListener('resize', updateArea); };
  }, []);
'''
s=s.replace('  useEffect(() => {\n    const updateFloating', insert+'\n  useEffect(() => {\n    const updateFloating',1)
p.write_text(s,encoding='utf-8')
p=Path('src/components/layout/Footer.jsx')
s=p.read_text(encoding='utf-8').replace("['Home', '/']", "['Home', '#home']").replace("['About', '/about']", "['About', '#about']").replace("'/#", "'#").replace('href="/"','href="#home"')
p.write_text(s,encoding='utf-8')
