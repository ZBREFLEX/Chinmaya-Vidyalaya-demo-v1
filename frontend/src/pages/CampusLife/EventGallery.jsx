import { useEffect, useMemo, useRef, useState } from 'react';
import { galleryStories, lifeUrl } from '../../content/campusLifeModel';
import { publicApi } from '../../services/publicApi';
import { SiteEditable } from '../../content/SiteContentContext';
import { youtubeVideoId } from '../../content/campusLifeVideo';

const GalleryText = ({ id, value, as: Tag = 'span', ...props }) => <SiteEditable id={`campus.life.text.${id}`} type="text" value={value}><Tag {...props}>{value}</Tag></SiteEditable>;

export default function EventGallery({ state, update, archiveStories = galleryStories, page, editMode = false, photoUses, onStoryChange, onStoryDelete, onStoryImageUpload, onStoryImageDelete, onStoryImageChange, onStoryVideoUpload, onAddGalleryStory, onDatabaseEventSave, onDatabaseEventDelete, onDatabaseEventImageUpload }) {
  const [dbEvents, setDbEvents] = useState([]);

  useEffect(() => {
    publicApi.getEvents().then(data => {
      if (data && Array.isArray(data)) setDbEvents(data);
    });
  }, []);

  const allGallery = useMemo(() => {
    const formatted = dbEvents.map(d => ({
      id: d._id,
      slug: d.legacySlug || d.legacyId || d._id,
      title: d.title,
      originalTitle: d.title,
      category: d.category || 'Event Gallery',
      categories: [d.category || 'Event Gallery'],
      body: [d.description || ''],
      dateText: d.dateText || (d.eventDate ? new Date(d.eventDate).toLocaleDateString() : 'Date not recorded'),
      years: d.dateText ? [d.dateText] : [],
      images: (d.images || []).map(img => ({
        ...img,
        id: img._id || img.publicId,
        preview: img.preview || img.url,
        thumbnail: img.thumbnail || img.url,
        alt: img.altText || d.title,
        caption: img.altText || d.title,
      })),
      gallery: true,
    }));
    return [...formatted, ...archiveStories.filter(story => story.gallery && (story.images.length || story.videos?.length))];
  }, [dbEvents, archiveStories]);
  const persistDatabaseEvent = async (id, patch) => {
    const saved = await onDatabaseEventSave(id, patch);
    setDbEvents(current => current.map(event => event._id === id ? saved : event));
    return saved;
  };

  const words = state.gq.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = allGallery.filter(s =>
    (!state.media || (state.media === 'photos' ? s.images.length : s.videos?.length)) &&
    (!state.gyear || (state.gyear === 'unknown' ? !s.years.length : s.years.includes(state.gyear))) &&
    words.every(w => [s.title, s.originalTitle || '', ...(s.body || []), ...s.categories, s.dateText].join(' ').toLowerCase().includes(w))
  );

  const grid = useRef(null);
  const [announcement, setAnnouncement] = useState('');
  const years = [...new Set(allGallery.flatMap(s => s.years))].sort((a, b) => b.localeCompare(a));
  const change = (patch, replace = false) => update({ ...patch, glimit: 6 }, replace, '#event-gallery');
  const clear = () => change({ gq: '', media: '', gyear: '' });

  useEffect(() => {
    const timer = setTimeout(() => setAnnouncement(`${results.length} matching albums. Showing ${Math.min(results.length, state.glimit)}.`), 250);
    return () => clearTimeout(timer);
  }, [results.length, state.glimit]);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !grid.current?.animate) return;
    let animation;
    try { animation = grid.current.animate([{ opacity: .55, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 170 }); } catch { /* Content stays visible. */ }
    return () => animation?.cancel();
  }, [state.media, state.gyear]);

  return <section id="event-gallery" className="event-gallery" tabIndex={-1} aria-labelledby="event-gallery-title"><div className="life-shell">
    <div className="life-section-heading" data-life-reveal><GalleryText id="gallery-eyebrow" as="p" className="eyebrow" value={page.galleryEyebrow} /><GalleryText id="gallery-title" as="h2" value={page.galleryTitle} /><GalleryText id="gallery-description" as="p" value={page.galleryDescription} /></div>
    {editMode ? <EventGalleryEditor stories={archiveStories.filter(story => story.gallery)} databaseEvents={dbEvents} photoUses={photoUses} onStoryChange={onStoryChange} onStoryDelete={onStoryDelete} onImageUpload={onStoryImageUpload} onImageDelete={onStoryImageDelete} onImageChange={onStoryImageChange} onVideoUpload={onStoryVideoUpload} onAddAlbum={onAddGalleryStory} onDatabaseEventSave={persistDatabaseEvent} onDatabaseEventDelete={async id => { await onDatabaseEventDelete(id); setDbEvents(current => current.filter(event => event._id !== id)); }} onDatabaseEventImageUpload={onDatabaseEventImageUpload} /> : <>
    <div className="life-filters"><label htmlFor="gallery-search">Search events<input id="gallery-search" type="search" placeholder="Try Talent Time, Annual Day, MUN…" value={state.gq} onChange={e => change({ gq: e.target.value }, true)} /></label><div><label htmlFor="gallery-media">Media</label><select id="gallery-media" value={state.media} onChange={e => change({ media: e.target.value })}><option value="">All media</option><option value="photos">Photos</option><option value="videos">Videos</option></select></div><div><label htmlFor="gallery-year">Year</label><select id="gallery-year" value={state.gyear} onChange={e => change({ gyear: e.target.value })}><option value="">All years</option>{years.map(y => <option key={y}>{y}</option>)}<option value="unknown">Year not recorded</option></select></div><button className="life-reset" onClick={clear}>Clear gallery filters</button></div>
    <div className="life-results-bar"><p>{results.length} {results.length === 1 ? 'album' : 'albums'} <span>· Showing {Math.min(state.glimit, results.length)}</span></p><span role="status" className="sr-only">{announcement}</span></div>
    <div className="event-albums" ref={grid}>{results.slice(0, state.glimit).map(story => {
      const photo = story.images[0], video = story.videos?.[0];
      const videoId = video ? youtubeVideoId(video.url) : '';
      const videoThumbnail = video?.thumbnail || (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '');
      const isCloud = photo && (photo.storageType === 'cloudinary' || (!photo.thumbnail && photo.url));
      const href = lifeUrl({ ...state, story: story.slug || story.id }, '#event-gallery');
      return <article className="event-album" key={story.id} data-life-reveal><a className="event-album__cover" href={href} tabIndex={-1} aria-hidden="true">{photo ? (isCloud ? <img src={photo.url || photo.thumbnail} width={photo.width || 400} height={photo.height || 300} loading="lazy" alt={photo.altText || photo.alt || ''} /> : <img src={photo.thumbnail} srcSet={`${photo.thumbnail} ${photo.thumbnailWidth}w, ${photo.preview} ${photo.previewWidth}w`} sizes="(max-width:700px) 92vw, 400px" width={photo.width} height={photo.height} loading="lazy" alt="" />) : videoThumbnail ? <img src={videoThumbnail} width="480" height="360" loading="lazy" alt="" /> : <span className="event-album__video-placeholder" aria-hidden="true">▶<small>Video</small></span>}<span className="event-album__type">{photo ? `${story.images.length} ${story.images.length === 1 ? 'photo' : 'photos'}` : '▶ Video'}{photo && video ? ' · Video' : ''}</span></a><div className="event-album__copy"><p className="life-story__date">{story.dateText}</p><h3><a href={href}>{story.title}</a></h3><a className="life-text-link" href={href}>{photo ? 'Open album' : 'Watch video'} <span aria-hidden="true">↗</span><span className="sr-only">: {story.title}</span></a></div></article>;
    })}</div>
    {!results.length && <div className="life-empty"><h3>No albums match these choices.</h3><p>Try another search, media type or year.</p><button className="button button--outline" onClick={clear}>Show all albums</button></div>}
    {results.length > state.glimit && <button className="button button--outline life-show-more" onClick={() => update({ glimit: state.glimit + 6 }, false, '#event-gallery')}>Show more albums ↓</button>}
    <p className="life-archive__note">Dates reflect the original reports. Videos open on the school’s YouTube channel; no video plays automatically.</p>
    </>}
  </div></section>;
}

function EventGalleryEditor({ stories: albums, databaseEvents = [], photoUses, onStoryChange, onStoryDelete, onImageUpload, onImageDelete, onImageChange, onVideoUpload, onAddAlbum, onDatabaseEventSave, onDatabaseEventDelete, onDatabaseEventImageUpload }) {
  const [query, setQuery] = useState('');
  const shown = albums.filter(story => `${story.title} ${story.category} ${story.dateText}`.toLowerCase().includes(query.toLowerCase()));
  const editVideo = (story, index, patch) => onStoryChange(story.id, { videos: (story.videos || []).map((video, i) => i === index ? { ...video, ...patch } : video) });
  const addVideo = story => onStoryChange(story.id, { videos: [...(story.videos || []), { id: `video-${Date.now()}`, type: 'file', title: 'New video', url: '' }] });
  const deleteVideo = (story, index) => onStoryChange(story.id, { videos: story.videos.filter((_, i) => i !== index) });

  return <div className="event-gallery-editor" data-website-editor-control="true">
    <div className="event-gallery-editor__toolbar"><label>Find an album<input type="search" placeholder="Search title or year" value={query} onChange={event => setQuery(event.target.value)} /></label><p>{shown.length} of {albums.length} albums in this draft</p><button type="button" className="button button--outline" onClick={onAddAlbum}>Add album</button></div>
    <div className="event-gallery-editor__list">{shown.map(story => <details className="event-gallery-editor__album" key={story.id} open={story.id.startsWith('gallery-') || undefined}>
      <summary><span className="event-gallery-editor__summary-image">{story.images?.[0] ? <img src={story.images[0].url || story.images[0].preview || story.images[0].thumbnail || story.images[0].src} alt="" /> : <span aria-hidden="true">▶</span>}</span><span className="event-gallery-editor__summary-copy"><strong>{story.title || 'Untitled album'}</strong><small>{story.dateText || 'Date not recorded'} · {(story.images || []).length} photos · {(story.videos || []).length} videos</small></span><span className="event-gallery-editor__expand">Edit album <span aria-hidden="true">⌄</span></span></summary>
      <div className="event-gallery-editor__body"><div className="event-gallery-editor__details"><label>Album title<input value={story.title} onChange={event => onStoryChange(story.id, { title: event.target.value, originalTitle: event.target.value })} /></label><label>Date shown<input value={story.dateText || ''} onChange={event => { const dateText = event.target.value; onStoryChange(story.id, { dateText, years: dateText.match(/(?:19|20)\d{2}/g) || [] }); }} /></label><label>Category<input value={story.category || ''} onChange={event => onStoryChange(story.id, { category: event.target.value, categories: [event.target.value] })} /></label><label>Album description<textarea rows={3} value={story.excerpt || ''} onChange={event => onStoryChange(story.id, { excerpt: event.target.value })} /></label><label>Full album report<textarea rows={5} value={Array.isArray(story.body) ? story.body.join('\n\n') : story.body || ''} onChange={event => onStoryChange(story.id, { body: event.target.value })} /></label><button type="button" className="event-gallery-editor__remove event-gallery-editor__delete-album" onClick={() => onStoryDelete(story.id)}>Delete album</button></div>
        <section className="event-gallery-editor__media"><header><div><h3>Photos</h3><p>These appear in the album reader.</p></div><label className="event-gallery-editor__add-media">Add photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => { const file = event.target.files?.[0]; if (file) onImageUpload(story.id, file); event.target.value = ''; }} /></label></header><div className="event-gallery-editor__photo-grid">{(story.images || []).map((photo, index) => <article key={photo.id || photo.url || photo.src || index}><img src={photo.url || photo.preview || photo.thumbnail || photo.src} alt={photo.altText || photo.alt || ''} /><label>Image description<input value={photo.altText || photo.alt || ''} onChange={event => onImageChange(story.id, index, { altText: event.target.value, alt: event.target.value })} /></label><label>Caption<input value={photo.caption || ''} onChange={event => onImageChange(story.id, index, { caption: event.target.value })} /></label><div><label className="event-gallery-editor__add-media">Replace photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => { const file = event.target.files?.[0]; if (file) onImageUpload(story.id, file, index); event.target.value = ''; }} /></label><button type="button" className="event-gallery-editor__remove" onClick={() => onImageDelete(story.id, index, photoUses?.get(photo.url || photo.src || photo.preview || photo.id) || [])}>Remove photo</button></div></article>)}</div></section>
        <section className="event-gallery-editor__media"><header><div><h3>Videos</h3><p>Paste a YouTube URL, use a direct MP4/WEBM URL, or upload a file.</p></div></header><div className="event-gallery-editor__video-list">{(story.videos || []).map((video, index) => { const youtubeId = youtubeVideoId(video.url); return <article key={`${video.id}-${index}`}><label>Video title<input value={video.title || ''} onChange={event => editVideo(story, index, { title: event.target.value })} /></label><label>Video URL<input value={video.url || ''} placeholder="https://youtube.com/watch?v=… or /videos/event.mp4" onChange={event => { const url = event.target.value; const id = youtubeVideoId(url); editVideo(story, index, id ? { url, id, type: 'youtube', thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, storageType: undefined, publicId: undefined } : { url, type: 'file', thumbnail: '', storageType: undefined, publicId: undefined }); }} /></label><div className="event-gallery-editor__video-actions"><label className="event-gallery-editor__add-media">{video.storageType === 'cloudinary' ? 'Replace uploaded file' : 'Choose video file'}<input type="file" accept="video/mp4,video/webm,.mp4,.webm" onChange={event => { const file = event.target.files?.[0]; if (file) onVideoUpload(story.id, index, file); event.target.value = ''; }} /></label><button type="button" className="event-gallery-editor__remove" onClick={() => deleteVideo(story, index)}>Remove video</button><span>{youtubeId ? 'YouTube video' : video.storageType === 'cloudinary' ? 'Uploaded video' : 'Direct video URL'}</span></div></article>; })}</div><button type="button" className="event-gallery-editor__add-video" onClick={() => addVideo(story)}>Add video</button></section>
      </div>
    </details>)}</div>
    {databaseEvents.length > 0 && <DatabaseEventEditor events={databaseEvents} onSave={onDatabaseEventSave} onDelete={onDatabaseEventDelete} onUploadImage={onDatabaseEventImageUpload} />}
    <p className="event-gallery-editor__hint">Changes are saved with the Campus Life preview’s Save draft and Save &amp; publish buttons. Uploaded media is cleaned up after publish if it is no longer used.</p>
  </div>;
}

function DatabaseEventEditor({ events, onSave, onDelete, onUploadImage }) {
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState('');
  const [message, setMessage] = useState('');
  const getEvent = event => ({ ...event, ...(drafts[event._id] || {}) });
  const update = (id, patch) => setDrafts(current => ({ ...current, [id]: { ...(current[id] || {}), ...patch } }));
  const save = async event => {
    const patch = drafts[event._id];
    if (!patch) return;
    setSavingId(event._id); setMessage('');
    try { await onSave(event._id, patch); setDrafts(current => { const next = { ...current }; delete next[event._id]; return next; }); setMessage('Saved. Database event changes are live.'); }
    catch (error) { setMessage(error.message || 'Could not save this event.'); }
    finally { setSavingId(''); }
  };
  const remove = async event => {
    if (!window.confirm(`Delete “${event.title || 'this event album'}” and its Cloudinary photos?`)) return;
    setSavingId(event._id); setMessage('Deleting album and Cloudinary photos…');
    try { await onDelete(event._id); setMessage('Event album and its Cloudinary photos were deleted.'); }
    catch (error) { setMessage(error.message || 'Could not delete this event album.'); }
    finally { setSavingId(''); }
  };
  const uploadImage = async (event, file, index = null) => {
    try {
      const uploaded = await onUploadImage(file);
      const image = { ...uploaded, storageType: 'cloudinary', altText: index === null ? '' : getEvent(event).images[index]?.altText || '' };
      const images = [...(getEvent(event).images || [])];
      if (index === null) images.push(image); else images[index] = image;
      update(event._id, { images });
      setMessage('Image uploaded. Save this event to apply it.');
    } catch (error) { setMessage(error.message || 'Could not upload this event photo.'); }
  };
  return <section className="event-gallery-editor__database"><header><div><h3>Database event albums</h3><p>These gallery records are stored separately from the archive albums. Saving here updates the live event record.</p></div><span>{events.length} records</span></header><div className="event-gallery-editor__list">{events.map(event => {
    const item = getEvent(event), dirty = Boolean(drafts[event._id]);
    return <details className="event-gallery-editor__album" key={event._id}><summary><span className="event-gallery-editor__summary-image">{item.images?.[0] ? <img src={item.images[0].url} alt="" /> : <span aria-hidden="true">▧</span>}</span><span className="event-gallery-editor__summary-copy"><strong>{item.title}</strong><small>{item.dateText || 'Date not recorded'} · {(item.images || []).length} photos</small></span><span className="event-gallery-editor__expand">Edit event <span aria-hidden="true">⌄</span></span></summary><div className="event-gallery-editor__body"><div className="event-gallery-editor__details"><label>Event title<input value={item.title || ''} onChange={e => update(event._id, { title: e.target.value })} /></label><label>Date shown<input value={item.dateText || ''} onChange={e => update(event._id, { dateText: e.target.value })} /></label><label>Category<input value={item.category || ''} onChange={e => update(event._id, { category: e.target.value })} /></label><label>Event description<textarea rows={4} value={item.description || ''} onChange={e => update(event._id, { description: e.target.value })} /></label></div><section className="event-gallery-editor__media"><header><div><h3>Event photos</h3><p>Upload, replace, or remove the photos shown in this album.</p></div><label className="event-gallery-editor__add-media">Add photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => { const file = e.target.files?.[0]; if (file) uploadImage(event, file); e.target.value = ''; }} /></label></header><div className="event-gallery-editor__photo-grid">{(item.images || []).map((image, index) => <article key={image.publicId || image.url || index}><img src={image.url} alt={image.altText || ''} /><label>Image description<input value={image.altText || ''} onChange={e => update(event._id, { images: item.images.map((photo, i) => i === index ? { ...photo, altText: e.target.value } : photo) })} /></label><div><label className="event-gallery-editor__add-media">Replace photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => { const file = e.target.files?.[0]; if (file) uploadImage(event, file, index); e.target.value = ''; }} /></label><button type="button" className="event-gallery-editor__remove" onClick={() => { if (window.confirm('Remove this photo? Cloudinary cleanup runs after you save the event.')) update(event._id, { images: item.images.filter((_, i) => i !== index) }); }}>Remove photo</button></div></article>)}</div></section><div className="event-gallery-editor__database-actions"><span>{dirty ? 'Unsaved changes' : 'No changes'}</span><button type="button" className="event-gallery-editor__remove" disabled={savingId === event._id} onClick={() => remove(event)}>Delete event album</button><button type="button" className="button button--primary" disabled={!dirty || savingId === event._id} onClick={() => save(event)}>{savingId === event._id ? 'Saving…' : 'Save event'}</button></div></div></details>;
  })}</div>{message && <p role="status" className="event-gallery-editor__hint">{message}</p>}</section>;
}
