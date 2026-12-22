import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { stories, defaultCampusLifeStories, lifeCategories, lifeYears, lifeById, lifeThemes, lifeDefaults, readLifeState, lifeUrl, munWebsite, readableLifeText } from '../../content/campusLifeModel';
import { SiteEditable, useWebsiteValue } from '../../content/SiteContentContext';
import { defaultCampusLifePageContent } from '../../content/campusLifePageContent';
import { publicApi } from '../../services/publicApi';
import EnquiryButton from '../../components/enquiry/EnquiryButton';
import CampusStoryReader from './CampusStoryReader';
import useLifeMotion from './useLifeMotion';
import EventGallery from './EventGallery';
import './CampusLife.css';

function ArchiveImage({ photo, eager = false, className = '' }) {
  if (!photo) return null;
  const isCloud = photo.storageType === 'cloudinary' || (!photo.thumbnail && photo.url);
  if (isCloud) {
    return <img className={className} src={photo.url} width={photo.width || 400} height={photo.height || 300} alt={photo.altText || photo.alt || ''} loading={eager ? 'eager' : 'lazy'} />;
  }
  return <img className={className} src={photo.preview} srcSet={`${photo.thumbnail} ${photo.thumbnailWidth}w, ${photo.preview} ${photo.previewWidth}w`} sizes="(max-width: 700px) 92vw, (max-width: 1000px) 45vw, 540px" width={photo.width} height={photo.height} alt={photo.alt || photo.altText || ''} loading={eager ? 'eager' : 'lazy'} />;
}

function EditableText({ id, value, as: Tag = 'span', ...props }) {
  return <SiteEditable id={`campus.life.text.${id}`} type="text" value={value}><Tag {...props}>{value}</Tag></SiteEditable>;
}

function EditableButton({ id, value, href, className, ...props }) {
  return <SiteEditable id={`campus.life.button.${id}`} type="button" value={{ text: value, href }}><a className={className} href={href} {...props}>{value}</a></SiteEditable>;
}

function FeaturedPhotoEditor({ story, index, uses = [], currentUse, onUpload, onDelete, enabled }) {
  if (!enabled || !story?.images?.[index] || !onUpload) return null;
  const otherUses = uses.filter(use => use !== currentUse);
  return <div className="life-feature-photo-editor" data-website-editor-control="true"><div className="life-feature-photo-editor__actions"><label className="life-feature-photo-editor__button">Change photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => { const file = event.target.files?.[0]; if (file) onUpload(story.id, file, index); event.target.value = ''; }} /></label><button type="button" className="life-feature-photo-editor__delete" onClick={() => onDelete(story.id, index, uses)}>Delete photo</button></div>{otherUses.length > 0 && <p>Also used in: {otherUses.join(' · ')}</p>}</div>;
}

const photoIdentity = photo => photo?.url || photo?.src || photo?.preview || photo?.id;

export default function CampusLife({ embeddedPreview = false, storiesEditMode = false, onStoryChange, onStoryDelete, onStoryImageUpload, onStoryImageDelete, onStoryImageChange, onStoryVideoUpload, onAddGalleryStory, onDatabaseEventSave, onDatabaseEventDelete, onDatabaseEventImageUpload }) {
  const [state, setState] = useState(() => readLifeState(window.location.search));
  const [dbStories, setDbStories] = useState([]);
  const [dbEvents, setDbEvents] = useState([]);
  const savedArchive = useWebsiteValue('campus_life_stories', defaultCampusLifeStories);
  const savedPageContent = useWebsiteValue('campus_life_page', defaultCampusLifePageContent);
  const page = { ...defaultCampusLifePageContent, ...savedPageContent, heroCaptions: savedPageContent.heroCaptions || defaultCampusLifePageContent.heroCaptions, themes: savedPageContent.themes || defaultCampusLifePageContent.themes };
  const archiveStories = (Array.isArray(savedArchive) ? savedArchive : defaultCampusLifeStories).map(story => ({ ...story, categories: story.categories?.length ? story.categories : [story.category || 'Celebrations'], body: Array.isArray(story.body) ? story.body : String(story.body || '').split(/\n\s*\n/).filter(Boolean), images: (story.images || []).map(image => image.storageType === 'cloudinary' ? { ...image, preview: image.url, thumbnail: image.url } : image) }));
  const archiveCategories = [...new Set([...lifeCategories, ...archiveStories.map(story => story.category).filter(Boolean)])];
  const archiveYears = [...new Set(archiveStories.flatMap(story => story.years || []))].sort((a, b) => b.localeCompare(a));
  const archiveById = Object.fromEntries(archiveStories.flatMap(story => [story.id, story.slug, ...(story.aliases || [])].map(id => [id, story])));
  const getArchiveStory = id => archiveById[id] || lifeById[id];
  const root = useRef(null);
  const [returnTarget, setReturnTarget] = useState(null);
  const activeStory = useRef(state.story);
  useEffect(() => { activeStory.current = state.story; }, [state.story]);
  const frames = useRef([]);
  const grid = useRef(null);
  const previousFilter = useRef(`${state.category}|${state.year}|${state.theme}`);
  useLifeMotion(root);

  useEffect(() => {
    publicApi.getCampusStories().then(data => {
      if (data && Array.isArray(data)) setDbStories(data);
    });
    // Gallery events open in the same reader, so they must be resolvable by id here.
    publicApi.getEvents().then(data => {
      if (data && Array.isArray(data)) setDbEvents(data);
    });
  }, []);

  const allStories = useMemo(() => {
    const formatted = dbStories.map(d => ({
      id: d._id,
      slug: d.legacyId || d._id,
      title: d.title,
      originalTitle: d.title,
      category: d.category || 'Service to Society',
      categories: [d.category || 'Service to Society'],
      body: [d.content || d.description || ''],
      dateText: d.dateText || (d.storyDate ? new Date(d.storyDate).toLocaleDateString() : 'Date not recorded'),
      years: d.dateText ? [d.dateText] : [],
      themes: ['culture'],
      aliases: [d.title],
      excerpt: d.excerpt || d.description || '',
      images: (d.images || []).map(img => ({
        ...img,
        id: img._id || img.publicId,
        preview: img.url,
        thumbnail: img.url,
        alt: img.altText || d.title,
        caption: img.altText || d.title,
      })),
      gallery: d.gallery || false,
    }));
    return [...formatted, ...archiveStories];
  }, [dbStories, savedArchive]);

  const eventReaders = useMemo(() => dbEvents.map(d => ({
    id: d._id,
    slug: d.legacySlug || d.legacyId || d._id,
    title: d.title,
    categories: [d.category || 'Event Gallery'],
    body: [d.description].filter(Boolean),
    dateText: d.dateText || (d.eventDate ? new Date(d.eventDate).toLocaleDateString() : 'Date not recorded'),
    images: (d.images || []).map(img => ({ ...img, id: img._id || img.publicId, preview: img.preview || img.url, thumbnail: img.thumbnail || img.url, alt: img.altText || d.title, caption: img.altText || d.title })),
  })), [dbEvents]);
  const selectedStory = allStories.find(s => s.id === state.story || s.slug === state.story) || eventReaders.find(s => s.id === state.story || s.slug === state.story) || archiveById[state.story] || lifeById[state.story];

  const words = state.q.trim().normalize('NFKD').toLowerCase().split(/\s+/).filter(Boolean);
  const results = allStories.filter(s =>
    (!state.category || s.categories.includes(state.category)) &&
    (!state.theme || (s.themes && s.themes.includes(state.theme))) &&
    (!state.year || (state.year === 'unknown' ? !s.years.length : s.years.includes(state.year))) &&
    words.every(word => [s.title, s.originalTitle || '', ...(s.body || []), ...s.categories, ...(s.aliases || []), s.dateText].join(' ').toLowerCase().includes(word))
  );
  const [announcement, setAnnouncement] = useState('');
  useEffect(() => {
    const timeout = setTimeout(() => setAnnouncement(`${results.length} matching ${results.length === 1 ? 'story' : 'stories'}. Showing ${Math.min(state.limit, results.length)}.`), 250);
    return () => clearTimeout(timeout);
  }, [results.length, state.limit]);

  const scrollSection = (hash, explicit = false) => {
    frames.current.forEach(cancelAnimationFrame);
    frames.current = [requestAnimationFrame(() => frames.current.push(requestAnimationFrame(() => {
      const target = hash ? document.getElementById(hash.replace(/^#/, '')) : root.current;
      if (!target) return;
      if (explicit) target.focus({ preventScroll: true });
      const behavior = explicit && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant';
      if (hash) target.scrollIntoView({ block: 'start', behavior });
      else window.scrollTo({ top: 0, behavior });
    })))];
  };

  const update = (patch, replace = false, hash = '#campus-stories') => {
    const next = { ...state, ...patch };
    const url = lifeUrl(next, hash);
    if (embeddedPreview) {
      const nextUrl = new URL(url, location.origin);
      const previewUrl = `${location.pathname}${nextUrl.search}${nextUrl.hash}`;
      if (previewUrl !== `${location.pathname}${location.search}${location.hash}`) history[replace ? 'replaceState' : 'pushState'](null, '', previewUrl);
    } else if (url !== `${location.pathname}${location.search}${location.hash}`) history[replace ? 'replaceState' : 'pushState'](null, '', url);
    setState(next);
  };
  const closeReader = () => {
    if (history.state?.campusLifeReader) history.back();
    else update({ story: '' }, true);
  };

  useLayoutEffect(() => {
    const header = document.querySelector('.navbar__inner');
    const updateOffset = () => root.current?.style.setProperty('--life-offset', `${Math.max(115, (header?.getBoundingClientRect().height || 0) + 28)}px`);
    updateOffset();
    if (!header) return undefined;
    if (typeof ResizeObserver !== 'function') { window.addEventListener('resize', updateOffset); return () => window.removeEventListener('resize', updateOffset); }
    const observer = new ResizeObserver(updateOffset); observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const oldRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    // A directly shared reader gets a local overview entry so Back closes it.
    const entry = readLifeState(location.search);
    if (entry.story && !history.state?.campusLifeReader) {
      const destination = `${location.pathname}${location.search}${location.hash}`;
      history.replaceState(null, '', lifeUrl({ ...entry, story: '' }, location.hash));
      history.pushState({ campusLifeReader: true }, '', destination);
    }
    const restore = () => {
      const next = readLifeState(location.search);
      const closingStory = activeStory.current && !next.story;
      setState(next);
      if (!next.story && !closingStory) scrollSection(location.hash);
    };
    const follow = event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target.closest('a[href]');
      if (!anchor || anchor.target || anchor.hasAttribute('download')) return;
      const url = new URL(anchor.href, location.href);
      if (embeddedPreview) {
        if (!root.current?.contains(anchor) || url.origin !== location.origin || !/^\/campus-life\/?$/.test(url.pathname)) return;
        event.preventDefault();
        const next = readLifeState(url.search);
        if (next.story && !anchor.closest('.campus-reader')) setReturnTarget(anchor);
        const destination = `${location.pathname}${url.search}${url.hash}`;
        if (destination !== `${location.pathname}${location.search}${location.hash}`) history.pushState(next.story ? { campusLifeReader: true } : null, '', destination);
        setState(next);
        if (!next.story) scrollSection(url.hash, true);
        return;
      }
      if (url.origin !== location.origin || !/^\/campus-life\/?$/.test(url.pathname)) return;
      event.preventDefault();
      const next = readLifeState(url.search);
      if (next.story && !anchor.closest('.campus-reader')) setReturnTarget(anchor);
      const destination = `${url.pathname}${url.search}${url.hash}`;
      if (destination !== `${location.pathname}${location.search}${location.hash}`) history.pushState(next.story ? { campusLifeReader: true } : null, '', destination);
      setState(next);
      if (!next.story) scrollSection(url.hash, true);
    };
    restore();
    document.addEventListener('click', follow, true); window.addEventListener('popstate', restore); window.addEventListener('hashchange', restore);
    return () => { history.scrollRestoration = oldRestoration; frames.current.forEach(cancelAnimationFrame); document.removeEventListener('click', follow, true); window.removeEventListener('popstate', restore); window.removeEventListener('hashchange', restore); };
  }, []);

  const filterKey = `${state.category}|${state.year}|${state.theme}`;
  useEffect(() => {
    let animation;
    if (previousFilter.current !== filterKey && !matchMedia('(prefers-reduced-motion: reduce)').matches && grid.current?.animate) {
      try { animation = grid.current.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 170 }); } catch { /* Filtering is immediate without animation. */ }
    }
    previousFilter.current = filterKey;
    const cancel = () => animation?.cancel();
    const preference = matchMedia('(prefers-reduced-motion: reduce)'); preference.addEventListener('change', cancel); window.addEventListener('beforeprint', cancel);
    return () => { cancel(); preference.removeEventListener('change', cancel); window.removeEventListener('beforeprint', cancel); };
  }, [filterKey]);

  const storyHref = story => lifeUrl({ ...state, story: story.slug });
  const themeHref = theme => lifeUrl({ ...lifeDefaults, theme });
  const groupStories = ['6-01', '7-01'].map(getArchiveStory);
  const heroPhotos = [getArchiveStory('1-03').images[0], getArchiveStory('5-05').images[0], getArchiveStory('0-03').images[1]];
  const featuredReferences = [
    ...heroPhotos.map((photo, index) => ({ photo, story: getArchiveStory(['1-03','5-05','0-03'][index]), imageIndex: [0,0,1][index], label: `Opening photo ${index + 1}` })),
    ...lifeThemes.map(theme => ({ photo: getArchiveStory(theme.story).images[theme.photo], story: getArchiveStory(theme.story), imageIndex: theme.photo, label: `${theme.label} section` })),
    ...groupStories.map(story => ({ photo: story.images[0], story, imageIndex: 0, label: `${story.title} section` })),
    { photo: getArchiveStory('4-08').images[0], story: getArchiveStory('4-08'), imageIndex: 0, label: 'CVMUN section' },
  ];
  const featuredUses = new Map();
  const archivePhotoUses = new Map();
  archiveStories.forEach(story => (story.images || []).forEach((photo, index) => {
    const identity = photoIdentity(photo);
    if (!identity) return;
    const uses = [...(archivePhotoUses.get(identity) || []), `Story reader: ${story.title}`, ...(index === 0 ? ['Campus stories card'] : []), ...(story.gallery ? ['Event Gallery album'] : [])];
    archivePhotoUses.set(identity, [...new Set(uses)]);
  }));
  dbEvents.forEach(event => (event.images || []).forEach(photo => {
    const identity = photoIdentity(photo);
    if (!identity) return;
    archivePhotoUses.set(identity, [...new Set([...(archivePhotoUses.get(identity) || []), `Event Gallery: ${event.title}`])]);
  }));
  dbStories.forEach(story => (story.images || []).forEach(photo => {
    const identity = photoIdentity(photo.url ? { ...photo, src: photo.url } : photo);
    if (!identity) return;
    archivePhotoUses.set(identity, [...new Set([...(archivePhotoUses.get(identity) || []), `Campus story: ${story.title}`])]);
  }));
  featuredReferences.forEach(({ photo, story, imageIndex, label }) => {
    const identity = photoIdentity(photo);
    if (!identity) return;
    const extraUses = [...(archivePhotoUses.get(identity) || []), `Story reader: ${story.title}`, ...(imageIndex === 0 ? ['Campus stories card'] : []), ...(story.gallery ? ['Event Gallery album'] : [])];
    featuredUses.set(identity, [...new Set([...(featuredUses.get(identity) || []), label, ...extraUses])]);
  });
  const activeFilters = [state.q && `Search: ${state.q}`, state.category, state.year === 'unknown' ? 'Year not recorded' : state.year, lifeThemes.find(t => t.id === state.theme)?.label].filter(Boolean);

  return <>
    <main id="main" className="campus-life-page" ref={root} tabIndex={-1}>
      <header className="life-opening life-shell">
        <nav className="life-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">Campus Life</span></nav>
        <div className="life-opening__grid"><div className="life-opening__copy"><EditableText id="opening-eyebrow" as="p" className="eyebrow" value={page.openingEyebrow} /><h1 tabIndex={-1}>{page.openingHeading.split('\n').map((line, i) => <EditableText key={i} id={`opening-heading-${i + 1}`} as={i ? 'em' : 'span'} data-life-reveal data-life-delay={i ? '70' : undefined} value={line} />)}</h1><EditableText id="opening-description" as="p" value={page.openingDescription} /><div className="life-opening__actions"><EditableButton id="opening-gallery-link" className="life-text-link" href="#event-gallery" value="Explore the event gallery" /><EditableButton id="opening-stories-link" className="button button--primary" href="#campus-stories" value="Explore campus stories ↓" /><EditableButton id="opening-groups-link" className="life-text-link" href="#student-groups" value="Discover student groups ↘" /></div></div>
          <div className="life-opening__photos">{heroPhotos.map((photo, i) => { const story = getArchiveStory(['1-03','5-05','0-03'][i]); const imageIndex = [0,0,1][i]; return <figure key={photo.id} data-life-reveal data-life-delay={100 + i * 70}><ArchiveImage photo={photo} eager /><FeaturedPhotoEditor story={story} index={imageIndex} uses={featuredUses.get(photoIdentity(photo))} currentUse={`Opening photo ${i + 1}`} onUpload={onStoryImageUpload} onDelete={onStoryImageDelete} enabled={storiesEditMode} /><figcaption><EditableText id={`hero-caption-${i + 1}`} value={page.heroCaptions[i]} /></figcaption></figure>; })}<EditableText id="hero-note" as="p" value={page.heroNote} /></div>
        </div>
      </header>

      <section id="life-themes" className="life-themes life-shell" tabIndex={-1} aria-label="Discover campus life">
        {lifeThemes.map((theme, i) => { const story = getArchiveStory(theme.story); const copy = page.themes[i]; return <article className={`life-theme life-theme--${theme.id}`} key={theme.id}>
          <div className="life-theme__copy" data-life-reveal><EditableText id={`theme-${i + 1}-label`} as="p" className="eyebrow" value={`0${i + 1} / ${copy.label}`} /><EditableText id={`theme-${i + 1}-title`} as="h2" value={copy.title} /><EditableText id={`theme-${i + 1}-description`} as="p" value={copy.description} /><EditableButton id={`theme-${i + 1}-link`} className="life-text-link" href={themeHref(theme.id)} value={`Explore ${copy.label.toLowerCase()} stories ↗`} /></div>
          <figure className="life-theme__photo" data-life-reveal data-life-delay="70"><a href={storyHref(story)} aria-label={`Read story: ${story.title}`}><ArchiveImage photo={story.images[theme.photo]} /><span className="life-photo-action" aria-hidden="true">Read story ↗</span></a><FeaturedPhotoEditor story={story} index={theme.photo} uses={featuredUses.get(photoIdentity(story.images[theme.photo]))} currentUse={`${theme.label} section`} onUpload={onStoryImageUpload} onDelete={onStoryImageDelete} enabled={storiesEditMode} /><figcaption><span>{story.dateText}</span><a href={storyHref(story)}>{story.title}</a></figcaption></figure>
        </article>; })}
      </section>

      <section id="student-groups" className="life-groups" tabIndex={-1} aria-labelledby="life-groups-title"><div className="life-shell">
        <div className="life-section-heading"><EditableText id="groups-eyebrow" as="p" className="eyebrow" value={page.groupsEyebrow} /><h2 id="life-groups-title">{page.groupsTitle.split('\n').map((line, i) => <span key={i}>{i > 0 && <br />}<EditableText id={`groups-title-${i + 1}`} value={line} /></span>)}</h2><EditableText id="groups-description" as="p" value={page.groupsDescription} /></div>
        <div className="life-group-grid">{groupStories.map(story => <article className="life-group" key={story.id}><a href={storyHref(story)} className="life-group__photo" data-life-reveal><ArchiveImage photo={story.images[0]} /><span className="life-photo-action">View all {story.images.length} photographs ↗</span></a><FeaturedPhotoEditor story={story} index={0} uses={featuredUses.get(photoIdentity(story.images[0]))} currentUse={`${story.title} section`} onUpload={onStoryImageUpload} onDelete={onStoryImageDelete} enabled={storiesEditMode} /><h3>{story.title}</h3><p>{story.body[0]}</p><a className="life-text-link" href={storyHref(story)}>Explore {story.title} <span aria-hidden="true">↗</span></a></article>)}</div>
        <div className="life-clubs-note"><div><EditableText id="clubs-eyebrow" as="p" className="eyebrow" value={page.clubsEyebrow} /><EditableText id="clubs-title" as="h3" value={page.clubsTitle} /><EditableText id="clubs-description" as="p" value={page.clubsDescription} /></div><EditableButton id="clubs-link" className="button button--outline" href={lifeUrl({ ...lifeDefaults, category: 'Houses & Clubs' })} value={`${page.clubsLink} ↗`} /></div>
      </div></section>

      <section id="cvmun" className="life-mun life-shell" tabIndex={-1} aria-labelledby="life-mun-title">
        <figure className="life-mun__photo" data-life-reveal><a href={storyHref(getArchiveStory('4-08'))} aria-label="Read the historical MUN story"><ArchiveImage photo={getArchiveStory('4-08').images[0]} /></a><FeaturedPhotoEditor story={getArchiveStory('4-08')} index={0} uses={featuredUses.get(photoIdentity(getArchiveStory('4-08').images[0]))} currentUse="CVMUN section" onUpload={onStoryImageUpload} onDelete={onStoryImageDelete} enabled={storiesEditMode} /><figcaption><EditableText id="mun-note" value={page.munNote} /></figcaption></figure>
        <div><EditableText id="mun-eyebrow" as="p" className="eyebrow" value={page.munEyebrow} /><EditableText id="mun-title" as="h2" value={page.munTitle} /><EditableText id="mun-description" as="p" value={page.munDescription} /><EditableButton id="mun-link" className="button button--primary" href={munWebsite} target="_blank" rel="noopener noreferrer" value={`${page.munLink} ↗`} /><EditableButton id="mun-archive-link" className="life-text-link life-mun__archive" href={storyHref(getArchiveStory('4-08'))} value={`${page.munArchiveLink} ↗`} /></div>
      </section>

      <section id="campus-stories" className="life-archive" tabIndex={-1} aria-labelledby="life-archive-title"><div className="life-shell">
        <div className="life-section-heading"><EditableText id="archive-eyebrow" as="p" className="eyebrow" value={page.archiveEyebrow} /><EditableText id="archive-title" as="h2" value={page.archiveTitle} /><EditableText id="archive-description" as="p" value={page.archiveDescription} /></div>
        {storiesEditMode ? <CampusStoriesEditor stories={archiveStories} onChange={onStoryChange} onDelete={onStoryDelete} onUpload={onStoryImageUpload} onDeleteImage={onStoryImageDelete} onImageChange={onStoryImageChange} /> : <><div className="life-filters"><label htmlFor="life-search">Search the archives<input id="life-search" type="search" placeholder="Try Onam, Oru Pidi Ari, MUN…" value={state.q} onChange={e => update({ q: e.target.value, limit: 6 }, true)} /></label><div><label htmlFor="life-category">Category</label><select id="life-category" value={state.category} onChange={e => update({ category: e.target.value, limit: 6 })}><option value="">All categories</option>{archiveCategories.map(c => <option key={c}>{c}</option>)}</select></div><div><label htmlFor="life-year">Year</label><select id="life-year" value={state.year} onChange={e => update({ year: e.target.value, limit: 6 })}><option value="">All years</option>{archiveYears.map(y => <option key={y}>{y}</option>)}<option value="unknown">Year not recorded</option></select></div><button className="life-reset" onClick={() => update({ ...lifeDefaults })}>Clear filters</button></div>
        <div className="life-results-bar"><p>{results.length} {results.length === 1 ? 'story' : 'stories'} <span>· Showing {Math.min(state.limit, results.length)}</span></p><span className="sr-only" role="status">{announcement}</span>{activeFilters.length > 0 && <div aria-label="Active filters">{activeFilters.map(filter => <span key={filter}>{filter}</span>)}{state.theme && <button onClick={() => update({ theme: '', limit: 6 })}>Remove theme filter ×</button>}</div>}</div>
        <div className="life-story-grid" ref={grid}>{results.slice(0, state.limit).map(story => <article key={story.id} className={`life-story${!story.images.length ? ' life-story--text' : ''}`}>
          {story.images.length > 0 && <a className="life-story__photo" href={storyHref(story)} tabIndex={-1} aria-hidden="true"><ArchiveImage photo={story.images[0]} /></a>}
          <div className="life-story__copy"><p className="life-story__category">{story.categories.join(' / ')}</p><p className="life-story__date">{story.dateText}</p><h3><a href={storyHref(story)}>{story.title}</a></h3><p className="life-story__excerpt">{readableLifeText(story.excerpt)}</p><a className="life-text-link" href={storyHref(story)}>Read story <span aria-hidden="true">↗</span><span className="sr-only">: {story.title}</span></a></div>
        </article>)}</div>
        {!results.length && <div className="life-empty"><h3>No stories match these choices.</h3><p>Try a broader search, choose another year or clear the filters to explore the full collection.</p><button className="button button--outline" onClick={() => update({ ...lifeDefaults })}>Show all stories</button></div>}
        {results.length > state.limit && <button className="button button--outline life-show-more" onClick={() => update({ limit: Math.min(stories.length, state.limit + 6) })}>Show more stories <span aria-hidden="true">↓</span></button>}
        <p className="life-archive__note">Dates are shown as recorded. Some reports have no year, and some archived entries contain photographs or a heading only.</p>
        <div className="life-print-overview"><p>The complete collection contains {archiveStories.length} stories, including Event Gallery. Visit /campus-life to search the archive and open full reports.</p><ul>{lifeCategories.map(category => { const count = archiveStories.filter(s => s.categories.includes(category)).length; return <li key={category}>{category}: {count} {count === 1 ? 'record' : 'records'}</li>; })}</ul></div>
        </>}</div></section>
      <EventGallery state={state} update={update} archiveStories={archiveStories} page={page} editMode={storiesEditMode} photoUses={featuredUses} onStoryChange={onStoryChange} onStoryDelete={onStoryDelete} onStoryImageUpload={onStoryImageUpload} onStoryImageDelete={onStoryImageDelete} onStoryImageChange={onStoryImageChange} onStoryVideoUpload={onStoryVideoUpload} onAddGalleryStory={onAddGalleryStory} onDatabaseEventSave={onDatabaseEventSave} onDatabaseEventDelete={onDatabaseEventDelete} onDatabaseEventImageUpload={onDatabaseEventImageUpload} />
      <aside className="life-closing life-shell"><div><EditableText id="closing-eyebrow" as="p" className="eyebrow" value={page.closingEyebrow} /><EditableText id="closing-title" as="h2" value={page.closingTitle} /><EditableText id="closing-description" as="p" value={page.closingDescription} /></div><SiteEditable id="campus.life.button.closing-link" type="button" value={{ text: `${page.closingButton} ↗`, href: '#admission' }}><EnquiryButton className="button button--primary">{page.closingButton} ↗</EnquiryButton></SiteEditable></aside>
    </main>
    {selectedStory && <CampusStoryReader key={selectedStory.id} story={selectedStory} onClose={closeReader} returnTo={returnTarget} />}
  </>;
}

function CampusStoriesEditor({ stories: archive, onChange, onDelete, onUpload, onDeleteImage, onImageChange }) {
  const [query, setQuery] = useState('');
  const shown = archive.filter(story => `${story.title} ${story.category} ${story.dateText}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="campus-stories-editor event-gallery-editor" data-website-editor-control="true">
    <div className="event-gallery-editor__toolbar"><label>Find a story<input type="search" placeholder="Search title, category or date" value={query} onChange={event => setQuery(event.target.value)} /></label><p>{shown.length} of {archive.length} stories</p></div>
    <div className="event-gallery-editor__list">{shown.map(story => <details className="event-gallery-editor__album" key={story.id}>
      <summary><span className="event-gallery-editor__summary-image">{story.images?.[0] ? <img src={story.images[0].url || story.images[0].preview || story.images[0].thumbnail || story.images[0].src} alt="" /> : <span aria-hidden="true">▧</span>}</span><span className="event-gallery-editor__summary-copy"><strong>{story.title || 'Untitled story'}</strong><small>{story.dateText || 'Date not recorded'} · {story.category || 'No category'} · {(story.images || []).length} photos</small></span><span className="event-gallery-editor__expand">Edit story <span aria-hidden="true">⌄</span></span></summary>
      <div className="event-gallery-editor__body"><div className="event-gallery-editor__details"><label>Story title<input aria-label="Story title" placeholder="Story title" value={story.title || ''} onChange={event => onChange(story.id, { title: event.target.value, originalTitle: event.target.value })} /></label><label>Category<input aria-label="Category" placeholder="Category" value={story.category || ''} onChange={event => onChange(story.id, { category: event.target.value, categories: [event.target.value] })} /></label><label>Date shown<input aria-label="Date" placeholder="Date or year" value={story.dateText || ''} onChange={event => { const dateText = event.target.value; onChange(story.id, { dateText, years: dateText.match(/(?:19|20)\d{2}/g) || [] }); }} /></label><label>Short description<textarea rows={3} aria-label="Short description" placeholder="Short description" value={story.excerpt || ''} onChange={event => onChange(story.id, { excerpt: event.target.value })} /></label><label>Full report<textarea rows={6} aria-label="Full report" placeholder="Full report" value={Array.isArray(story.body) ? story.body.join('\n\n') : story.body || ''} onChange={event => onChange(story.id, { body: event.target.value })} /></label><button type="button" className="event-gallery-editor__remove event-gallery-editor__delete-album" onClick={() => onDelete(story.id)}>Delete story</button></div>
        <section className="event-gallery-editor__media"><header><div><h3>Photos</h3><p>These photos are shown in the story reader.</p></div><label className="event-gallery-editor__add-media">Add photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => { const file = event.target.files?.[0]; if (file) onUpload(story.id, file); event.target.value = ''; }} /></label></header><div className="event-gallery-editor__photo-grid">{(story.images || []).map((image, index) => <article key={image.id || image.url || image.src || index}><img src={image.url || image.preview || image.thumbnail || image.src} alt={image.altText || image.alt || ''} /><label>Image description<input aria-label="Photo alt text" placeholder="Photo description" value={image.altText || image.alt || ''} onChange={event => onImageChange(story.id, index, { altText: event.target.value, alt: event.target.value })} /></label><label>Caption<input aria-label="Photo caption" placeholder="Caption" value={image.caption || ''} onChange={event => onImageChange(story.id, index, { caption: event.target.value })} /></label><button type="button" className="event-gallery-editor__remove" onClick={() => onDeleteImage(story.id, index)}>Remove photo</button></article>)}</div></section>
      </div>
    </details>)}</div>
  </div>;
}
