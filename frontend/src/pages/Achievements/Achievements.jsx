import { useEffect, useMemo, useRef, useState } from 'react';
import { achievements, achievementCategories, achievementYears, achievementById, achievementDefaults, readAchievementState, achievementUrl, featuredAchievements } from '../../content/achievementsModel';
import { publicApi } from '../../services/publicApi';
import CampusStoryReader from '../CampusLife/CampusStoryReader';
import useLifeMotion from '../CampusLife/useLifeMotion';
import EnquiryButton from '../../components/enquiry/EnquiryButton';
import '../CampusLife/CampusLife.css';
import './Achievements.css';

function RecognitionImage({ photo, eager = false }) {
  if (!photo) return null;
  const isCloud = photo.storageType === 'cloudinary' || (!photo.thumbnail && photo.url);
  if (isCloud) {
    return <img src={photo.url} width={photo.width || 800} height={photo.height || 1000} loading={eager ? 'eager' : 'lazy'} alt={photo.altText || photo.alt || ''} />;
  }
  return <img src={photo.thumbnail} srcSet={`${photo.thumbnail} ${photo.thumbnailWidth}w, ${photo.preview} ${photo.previewWidth}w`} sizes="(max-width:700px) 90vw, 380px" width={photo.width} height={photo.height} loading={eager ? 'eager' : 'lazy'} alt={photo.alt || photo.altText || ''} />;
}
export default function Achievements({ embeddedPreview = false }) {
  const root = useRef(null), grid = useRef(null), active = useRef('');
  const [state, setState] = useState(() => readAchievementState(location.search));
  const [dbAchievements, setDbAchievements] = useState([]);
  const [dbResults, setDbResults] = useState([]);
  const [returnTo, setReturnTo] = useState(null), [announcement, setAnnouncement] = useState('');
  useEffect(() => { active.current = state.achievement; }, [state.achievement]);
  useLifeMotion(root);

  useEffect(() => {
    Promise.all([publicApi.getAchievements(), publicApi.getResults()]).then(([ach, res]) => {
      if (ach && Array.isArray(ach)) setDbAchievements(ach);
      if (res && Array.isArray(res)) setDbResults(res);
    });
  }, []);

  const { wallList, archiveList, lookupList } = useMemo(() => {
    const formattedAch = dbAchievements.map(d => ({
      id: d._id,
      slug: d.legacyId || d._id,
      title: d.title,
      originalTitle: '',
      category: d.category || 'Academic',
      categories: [d.category || 'Academic'],
      body: [d.description].filter(Boolean),
      dateText: d.dateText || 'Year not recorded',
      years: d.dateText ? [d.dateText] : [],
      excerpt: d.excerpt || d.description || '',
      images: (d.images || []).map(img => ({
        ...img,
        id: img._id || img.publicId,
        preview: img.url,
        thumbnail: img.url,
        alt: img.altText || d.title,
        caption: img.altText || d.title,
      })),
    }));

    const formattedRes = dbResults.map(r => ({
      id: r._id,
      slug: r.legacyId || r._id,
      title: r.title,
      originalTitle: '',
      category: r.resultType || 'Academic',
      categories: [r.resultType || 'Academic'],
      body: [r.academicYear && `Academic year: ${r.academicYear}`, r.resultType && `Result type: ${r.resultType}`, r.description].filter(Boolean),
      dateText: r.academicYear || '',
      years: r.academicYear ? [r.academicYear] : [],
      excerpt: r.description || '',
      images: (r.images || []).map(img => ({
        ...img,
        id: img._id || img.publicId,
        preview: img.url,
        thumbnail: img.url,
        alt: img.altText || r.title,
        caption: img.altText || r.title,
      })),
    }));

    // Wall of Recognition: database achievements ONLY (plus the existing static featured items).
    // Results Archive: database results ONLY (plus the existing static archive). They never mix.
    return {
      wallList: [...formattedAch, ...featuredAchievements],
      archiveList: [...formattedRes, ...achievements],
      lookupList: [...formattedAch, ...formattedRes],
    };
  }, [dbAchievements, dbResults]);

  const words = state.q.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const results = archiveList.filter(a =>
    (!state.category || a.categories.includes(state.category)) &&
    (!state.year || (state.year === 'unknown' ? !a.years.length : a.years.includes(state.year))) &&
    words.every(w => [a.title, a.originalTitle || '', a.publicNote || '', ...(a.body || []), a.dateText, ...a.categories].join(' ').toLowerCase().includes(w))
  );

  const selected = lookupList.find(a => a.id === state.achievement || a.slug === state.achievement) || achievementById[state.achievement];
  const href = achievement => achievementUrl({ ...state, achievement: achievement.slug || achievement.id });
  const update = (patch, replace = false) => {
    const next = { ...state, ...patch };
    if (embeddedPreview) {
      const nextUrl = new URL(achievementUrl(next), location.origin);
      const previewUrl = `${location.pathname}${nextUrl.search}${nextUrl.hash}`;
      if (previewUrl !== `${location.pathname}${location.search}${location.hash}`) history[replace ? 'replaceState' : 'pushState'](null, '', previewUrl);
    } else history[replace ? 'replaceState' : 'pushState'](null, '', achievementUrl(next));
    setState(next);
  };
  const close = () => { if (history.state?.achievementReader) history.back(); else update({ achievement: '' }, true); };
  useEffect(() => {
    const timer = setTimeout(() => setAnnouncement(`${results.length} matching achievements. Showing ${Math.min(state.limit, results.length)}.`), 250);
    return () => clearTimeout(timer);
  }, [results.length, state.limit]);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !grid.current?.animate) return;
    let animation;
    try { animation = grid.current.animate([{ opacity: .5 }, { opacity: 1 }], { duration: 170 }); } catch { /* Content stays visible. */ }
    return () => animation?.cancel();
  }, [state.category, state.year]);
  useEffect(() => {
    const previous = history.scrollRestoration; history.scrollRestoration = 'manual';
    let frame;
    const scroll = (hash, focus = false) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => { const target = document.getElementById(hash.replace('#', ''));
        if (target) { if (focus) target.focus({ preventScroll: true }); target.scrollIntoView({ behavior: focus && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' }); }
      });
    };
    const entry = readAchievementState(location.search);
    if (entry.achievement && !history.state?.achievementReader) {
      const destination = location.href;
      history.replaceState(null, '', achievementUrl({ ...entry, achievement: '' }, location.hash)); history.pushState({ achievementReader: true }, '', destination);
    }
    const restore = () => {
      const next = readAchievementState(location.search), closing = active.current && !next.achievement;
      setState(next); if (!next.achievement && !closing) scroll(location.hash);
    };
    const follow = event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target.closest('a[href]'); if (!anchor || anchor.target) return;
      const url = new URL(anchor.href, location.href);
      if (embeddedPreview) {
        if (!root.current?.contains(anchor) || url.origin !== location.origin) return;
        if (!/^\/achievements\/?$/.test(url.pathname)) { event.preventDefault(); return; }
        event.preventDefault(); const next = readAchievementState(url.search);
        if (next.achievement) setReturnTo(anchor);
        const destination = `${location.pathname}${url.search}${url.hash}`;
        if (destination !== `${location.pathname}${location.search}${location.hash}`) history.pushState(next.achievement ? { achievementReader: true } : null, '', destination);
        setState(next); if (!next.achievement) { if (url.hash) scroll(url.hash, true); else window.scrollTo({ top: 0, behavior: 'instant' }); }
        return;
      }
      if (url.origin !== location.origin || !/^\/achievements\/?$/.test(url.pathname)) return;
      event.preventDefault(); const next = readAchievementState(url.search);
      if (next.achievement) setReturnTo(anchor);
      if (url.href !== location.href) history.pushState(next.achievement ? { achievementReader: true } : null, '', url);
      setState(next); if (!next.achievement) { if (url.hash) scroll(url.hash, true); else window.scrollTo({ top: 0, behavior: 'instant' }); }
    };
    restore(); document.addEventListener('click', follow, true); window.addEventListener('popstate', restore); window.addEventListener('hashchange', restore);
    return () => { cancelAnimationFrame(frame); history.scrollRestoration = previous; document.removeEventListener('click', follow, true); window.removeEventListener('popstate', restore); window.removeEventListener('hashchange', restore); };
  }, []);
  return <><main id="main" className="achievements-page" ref={root} tabIndex={-1}>
    <header className="achievement-opening life-shell"><nav className="life-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">Achievements</span></nav><p className="eyebrow" data-life-reveal>Achievements</p><h1 tabIndex={-1} data-life-reveal>Effort recognised.<br /><em>Possibilities expanded.</em></h1><div className="achievement-opening__bottom"><p>From academic milestones to the playing field and the stage, discover the students, teams and teachers recognised in our school archives.</p><a className="life-text-link" href="#browse-achievements">Browse the collection ↓</a></div></header>
    <section id="featured-recognition" className="recognition-featured life-shell" tabIndex={-1} aria-labelledby="recognition-title"><div className="recognition-section-title"><p className="eyebrow">A wall of recognition</p><h2 id="recognition-title">Dedication, in many forms.</h2></div><div className="recognition-featured__grid">{wallList.map((a, i) => {
      const photo = a.images.find(im => !im.poster) || a.images[0];
      return <article key={a.id} data-life-reveal data-life-delay={i * 65}>{photo ? <a className={`recognition-image${photo.poster ? ' recognition-image--poster' : ''}`} href={href(a)} tabIndex={-1} aria-hidden="true"><RecognitionImage photo={photo} eager={i === 0} /></a> : null}<p className="recognition-date">{a.dateText}</p><h3><a href={href(a)}>{a.title}</a></h3><p>{a.excerpt}</p><a className="life-text-link" href={href(a)}>View achievement ↗<span className="sr-only">: {a.title}</span></a></article>;
    })}</div></section>
    <section id="browse-achievements" className="recognition-browse" tabIndex={-1} aria-labelledby="browse-title"><div className="life-shell"><div className="recognition-section-title"><p className="eyebrow">Explore the archives</p><h2 id="browse-title">Every effort has a story.</h2><p>Search a name, competition or award. Dates and outcomes reflect the supplied records.</p></div>
      <div className="life-filters"><label htmlFor="achievement-search">Search achievements<input id="achievement-search" type="search" placeholder="Name, competition, award…" value={state.q} onChange={e => update({ q: e.target.value, limit: 6 }, true)} /></label><div><label htmlFor="achievement-category">Category</label><select id="achievement-category" value={state.category} onChange={e => update({ category: e.target.value, limit: 6 })}><option value="">All categories</option>{achievementCategories.map(c => <option key={c}>{c}</option>)}</select></div><div><label htmlFor="achievement-year">Year</label><select id="achievement-year" value={state.year} onChange={e => update({ year: e.target.value, limit: 6 })}><option value="">All years</option>{achievementYears.map(y => <option key={y}>{y}</option>)}<option value="unknown">Year not recorded</option></select></div><button className="life-reset" onClick={() => update({ ...achievementDefaults })}>Clear filters</button></div>
      <div className="life-results-bar"><p>{results.length} {results.length === 1 ? 'achievement' : 'achievements'} <span>· Showing {Math.min(state.limit, results.length)}</span></p><span role="status" className="sr-only">{announcement}</span></div>
      <div className="recognition-grid" ref={grid}>{results.slice(0, state.limit).map(a => <article className={`recognition-card${!a.images.length ? ' recognition-card--text' : ''}`} key={a.id}>{a.images.length > 0 && <a className={`recognition-image${a.images[0].poster ? ' recognition-image--poster' : ''}`} href={href(a)} tabIndex={-1} aria-hidden="true"><RecognitionImage photo={a.images[0]} /></a>}<div className="recognition-card__copy"><p className="recognition-category">{a.categories.join(' / ')}</p><p className="recognition-date">{a.dateText}</p><h3><a href={href(a)}>{a.title}</a></h3><p className="recognition-excerpt">{a.excerpt}</p><a className="life-text-link" href={href(a)}>View achievement ↗<span className="sr-only">: {a.title}</span></a></div></article>)}</div>
      {!results.length && <div className="life-empty"><h3>No achievements match these choices.</h3><p>Try a shorter search or another category or year.</p><button className="button button--outline" onClick={() => update({ ...achievementDefaults })}>Show all achievements</button></div>}
      {results.length > state.limit && <button className="button button--outline life-show-more" onClick={() => update({ limit: state.limit + 6 })}>Show more achievements ↓</button>}
      <p className="recognition-archive-note">This is a historical collection. Where a date or individual name cannot be confirmed, the original poster remains available without an inferred detail.</p><p className="recognition-print-summary">{achievements.length} achievement records. Browse the complete collection at /achievements.</p>
    </div></section>
    <aside className="life-closing life-shell"><div><p className="eyebrow">Growing with purpose</p><h2>Room to discover.<br />Confidence to grow.</h2><p>Explore learning and life at Chinmaya Vidyalaya.</p></div><EnquiryButton className="button button--primary">Enquire about admission ↗</EnquiryButton></aside>
  </main>{selected && <CampusStoryReader key={selected.id} story={selected} onClose={close} returnTo={returnTo} recordType="achievement" />}</>;
}
