import { useEffect, useMemo, useRef, useState } from 'react';
import { EVENTS_SECTION_ENABLED, HOME_EVENTS } from '../../config/events';
import { SiteEditable, useWebsiteValue } from '../../content/SiteContentContext';
import './EventsSection.css';

const REGISTRATION_URL = 'https://forms.gle/t2xNLsJMTPUXdngg7';

function Poster({ src, title, className = '', id }) {
  if (!src) return null;
  const savedImage = useWebsiteValue(id, { src, alt: `${title} event poster` });
  const image = savedImage;
  return <a className={`event-poster ${className}`} href={image.src} target="_blank" rel="noreferrer" aria-label={`Open the full ${title} poster in a new tab`}>
    <img src={image.src} alt={image.alt} loading="lazy" />
    <span className="event-poster__hint">View full poster ↗</span>
  </a>;
}

function CardCover({ event }) {
  const imageId = `event.${event.id}.image`;
  const poster = useWebsiteValue(imageId, { src: event.posterUrl || '', alt: `${event.title} event image` });
  const defaults = [poster.src && { type: 'image', src: poster.src, alt: poster.alt }, event.videoUrl && { type: 'video', src: event.videoUrl, alt: '' }].filter(Boolean);
  const media = useWebsiteValue(`event.${event.id}.media`, defaults);
  const image = media.find(item => item.type === 'image');
  const video = media.find(item => item.type === 'video');
  if (image) return <div className="event-card__cover event-card__cover--poster"><img src={image.src} alt={image.alt} loading="lazy" />{video && <span className="event-card__video-badge"><span aria-hidden="true">&#9654;</span> Video available</span>}</div>;
  if (video) return <div className="event-card__cover event-card__cover--video"><video src={video.src} muted playsInline preload="metadata" aria-label={`${event.title} video preview`} /><span className="event-card__video-badge">▶ Video</span></div>;
  return <div className="event-card__cover event-card__cover--empty" aria-hidden="true">School event</div>;
}

function EventDetails({ event, eventMediaEditor }) {
  const defaultPosterUrl = event.posterUrl || (event.mediaType === 'image' ? event.mediaUrl : '');
  const defaultVideoUrl = event.videoUrl || (event.mediaType === 'video' ? event.mediaUrl : '');
  const title = useWebsiteValue(`event.${event.id}.title`, event.title);
  const eventHeading = useWebsiteValue(`event.${event.id}.heading`, 'ALUMNOVA 2026');
  const category = useWebsiteValue(`event.${event.id}.category`, event.category || '');
  const venue = useWebsiteValue(`event.${event.id}.venue`, event.venue || '');
  const date = useWebsiteValue(`event.${event.id}.date`, event.date || '');
  const time = useWebsiteValue(`event.${event.id}.time`, event.time || '');
  const registration = useWebsiteValue(`event.${event.id}.registration`, { text: 'Registration Form for Alumnova', href: REGISTRATION_URL });
  const description = useWebsiteValue(`event.${event.id}.description`, event.fullDescription || event.summary || event.description || '');
  const poster = useWebsiteValue(`event.${event.id}.image`, { src: defaultPosterUrl, alt: `${title} event poster` });
  const defaultMedia = [poster.src && { type: 'image', src: poster.src, alt: poster.alt }, defaultVideoUrl && { type: 'video', src: defaultVideoUrl, alt: '' }].filter(Boolean);
  const media = useWebsiteValue(`event.${event.id}.media`, defaultMedia);
  const firstVideoIndex = media.findIndex(item => item.type === 'video');
  const [activeMediaIndex, setActiveMediaIndex] = useState(() => firstVideoIndex >= 0 ? firstVideoIndex : eventMediaEditor ? -1 : 0);
  const [uploading, setUploading] = useState('');
  const [mediaError, setMediaError] = useState('');
  useEffect(() => {
    const videoIndex = media.findIndex(item => item.type === 'video');
    setActiveMediaIndex(videoIndex >= 0 ? videoIndex : eventMediaEditor ? -1 : 0);
  }, [event.id]);
  useEffect(() => { if (eventMediaEditor && activeMediaIndex < 0 && media.findIndex(item => item.type === 'video') >= 0) setActiveMediaIndex(media.findIndex(item => item.type === 'video')); }, [activeMediaIndex, eventMediaEditor, media]);
  const activeMedia = media[activeMediaIndex] || (eventMediaEditor ? undefined : media[0]);
  const posterUrl = poster.src || '';
  const videoUrl = media.find(item => item.type === 'video')?.src || '';
  const uploadMedia = async (file, slot, remove = false, mediaIndex = -1) => {
    if ((!file && !remove) || !eventMediaEditor) return;
    setUploading(slot);
    setMediaError('');
    try {
      const activeIndex = await eventMediaEditor({ event, file, slot, media, poster, action: remove ? 'delete' : 'upload', mediaIndex, activeMediaIndex });
      if (typeof activeIndex === 'number') setActiveMediaIndex(activeIndex);
    } catch (reason) {
      setMediaError(reason.message || 'Could not save event media.');
    } finally {
      setUploading('');
    }
  };
  const uploadControl = (label, slot, accept) => <label className="event-media-edit-action" key={slot}>
    <input type="file" accept={accept} disabled={Boolean(uploading)} onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; uploadMedia(file, slot); }} />
    {uploading === slot ? 'Uploading…' : label}
  </label>;
  const detailsLayout = eventMediaEditor || (posterUrl && videoUrl) ? 'event-details--poster-video' : posterUrl ? 'event-details--poster-only' : 'event-details--video-only';
  return <section className={`event-details ${detailsLayout}`} id="event-details" aria-labelledby="event-details-title">
    <div className="event-details__poster-column">
      {posterUrl ? <Poster id={`event.${event.id}.image`} src={posterUrl} title={title} className="event-poster--large" /> : eventMediaEditor ? <div className="event-media-empty event-media-poster-placeholder"><strong>Main event poster</strong></div> : videoUrl ? <video className="event-details__video event-details__video--poster-only" src={videoUrl} poster={event.videoPoster} controls playsInline preload="metadata">Your browser does not support the video element.</video> : null}
      {eventMediaEditor && <div className="event-media-edit-poster">{uploadControl(posterUrl ? 'Replace poster' : 'Add main poster', 'poster', 'image/jpeg,image/png,image/webp')}{posterUrl && <button type="button" className="event-media-edit-action event-media-edit-remove" disabled={Boolean(uploading)} onClick={() => uploadMedia(undefined, 'poster', true)}>Remove poster</button>}</div>}
    </div>
    <div className="event-details__copy-column">
      <SiteEditable id={`event.${event.id}.heading`} value={eventHeading}><h2 className="alumnova-typewriter">{eventHeading}</h2></SiteEditable>
      {category && <SiteEditable id={`event.${event.id}.category`} value={category}><span className="event-details__category">{category}</span></SiteEditable>}
      <SiteEditable id={`event.${event.id}.registration`} type="button" value={registration}><a className="events-section__register event-details__register" href={registration.href} target="_blank" rel="noreferrer">{registration.text} <span aria-hidden="true">&#8599;</span></a></SiteEditable>
      <SiteEditable id={`event.${event.id}.title`} value={title}><h3 id="event-details-title">{title}</h3></SiteEditable>
      {(venue || date || time) && <dl className="event-details__facts">
        {venue && <SiteEditable id={`event.${event.id}.venue`} value={venue}><div><dt>Venue</dt><dd>{venue}</dd></div></SiteEditable>}
        {date && <SiteEditable id={`event.${event.id}.date`} value={date}><div><dt>Date</dt><dd>{date}</dd></div></SiteEditable>}
        {time && <SiteEditable id={`event.${event.id}.time`} value={time}><div><dt>Time</dt><dd>{time}</dd></div></SiteEditable>}
      </dl>}
      {description && <SiteEditable id={`event.${event.id}.description`} value={description}><p className="event-details__description">{description}</p></SiteEditable>}
    </div>
    {(media.length > 0 || eventMediaEditor) && <div className="event-details__video-column">
      {activeMedia?.type === 'video' ? <video className="event-details__video" src={activeMedia.src} controls playsInline preload="metadata">Your browser does not support the video element.</video> : activeMedia?.type === 'image' ? <img className="event-details__video event-media-stage-image" src={activeMedia.src} alt={activeMedia.alt || `${event.title} event photo`} /> : eventMediaEditor ? <div className="event-media-empty"><span aria-hidden="true">▶</span><strong>Main event video</strong>{uploadControl('Add main video', 'main-video', 'video/mp4,video/webm')}</div> : null}
      {eventMediaEditor && activeMedia && <div className="event-media-edit-video-actions">{uploadControl(videoUrl ? 'Replace main video' : 'Add main video', 'main-video', 'video/mp4,video/webm')}{videoUrl && <button type="button" className="event-media-edit-action event-media-edit-remove" disabled={Boolean(uploading)} onClick={() => uploadMedia(undefined, 'main-video', true)}>Remove main video</button>}</div>}
      {media.length > 0 && <div className="event-details__thumbnails" aria-label="Event media">{media.map((item, index) => {
        const mainPoster = Boolean(posterUrl) && item.type === 'image' && item.src === posterUrl;
        const mainVideo = item.type === 'video' && index === media.findIndex(entry => entry.type === 'video');
        const deleteSlot = mainPoster ? 'poster' : mainVideo ? 'main-video' : 'additional';
        return <div className="event-media-thumbnail" key={`${item.src}-${index}`}>
          <button type="button" className={index === activeMediaIndex ? 'is-active' : ''} onClick={() => setActiveMediaIndex(index)} aria-label={`Show ${item.type} ${index + 1}`}>{item.type === 'image' ? <img src={item.src} alt={item.alt || ''} loading="lazy" /> : <video src={item.src} muted playsInline preload="metadata" aria-hidden="true" />}<span>{item.type === 'image' ? 'Photo' : 'Video'}</span></button>
          {eventMediaEditor && <button type="button" className="event-media-thumbnail__remove" disabled={Boolean(uploading)} onClick={() => uploadMedia(undefined, deleteSlot, true, index)} aria-label={`Remove ${item.type} ${index + 1}`}>×</button>}
        </div>;
      })}</div>}
      {eventMediaEditor && <div className="event-media-edit-additional">{uploadControl('＋ Photo', 'additional-image', 'image/jpeg,image/png,image/webp')}{uploadControl('＋ Video', 'additional-video', 'video/mp4,video/webm')}</div>}
      {mediaError && <p className="event-media-edit-error" role="alert">{mediaError}</p>}
    </div>}
  </section>;
}

export default function EventsSection({ eventMediaEditor }) {
  const eventsEnabled = useWebsiteValue('events_enabled', EVENTS_SECTION_ENABLED);
  const sectionHeading = useWebsiteValue('events_heading', 'School Events & Activities');
  const sectionDescription = useWebsiteValue('events_description', 'Discover the events and activities happening at Chinmaya Vidyalaya.');
  const events = useMemo(() => HOME_EVENTS.filter(event => event.published === true && event.enabled !== false && event.title?.trim()).sort((a, b) => (a.order ?? 999) - (b.order ?? 999)), []);
  const [selectedId, setSelectedId] = useState(() => events[0]?.id ?? null);
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef(null);
  const selected = events.find(event => event.id === selectedId);
  if (!eventsEnabled || !events.length) return null;

  const scrollToIndex = index => {
    const track = trackRef.current;
    const card = track?.querySelector('[data-event-card]');
    if (!track || !card) return;
    const style = getComputedStyle(track);
    const step = card.getBoundingClientRect().width + (parseFloat(style.columnGap || style.gap) || 0);
    track.scrollTo({ left: Math.max(0, Math.min(index * step, track.scrollWidth - track.clientWidth)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    setActiveIndex(index);
  };

  const handleScroll = () => {
    const track = trackRef.current;
    const card = track?.querySelector('[data-event-card]');
    if (!track || !card) return;
    const style = getComputedStyle(track);
    const step = card.getBoundingClientRect().width + (parseFloat(style.columnGap || style.gap) || 0);
    setActiveIndex(Math.min(events.length - 1, Math.round(track.scrollLeft / step)));
  };

  return <section className="events-section" id="events" aria-labelledby="events-heading">
    <div className="section-shell">
      <header className="events-section__header">
        <p className="eyebrow">EVENTS &amp; HIGHLIGHTS</p>
        <div className="events-section__heading-row"><h2 id="events-heading">{sectionHeading.split('&')[0].trim()} &amp; <span>{sectionHeading.split('&').slice(1).join('&').trim()}</span></h2></div>
        <p className="events-section__subtitle">{sectionDescription}</p>
      </header>
      {(events.length > 1 || !selected) && <>
        <div className="events-carousel__toolbar"><span>Explore events · {events.length} {events.length === 1 ? 'story' : 'stories'}</span><div className="events-carousel__arrows"><button type="button" aria-label="Previous event" disabled={activeIndex === 0} onClick={() => scrollToIndex(Math.max(0, activeIndex - 1))}>←</button><button type="button" aria-label="Next event" disabled={activeIndex >= events.length - 1} onClick={() => scrollToIndex(Math.min(events.length - 1, activeIndex + 1))}>→</button></div></div>
        <div className="events-carousel" ref={trackRef} onScroll={handleScroll} role="region" aria-label="School events. Scroll horizontally to browse." tabIndex="0">
          {events.map((event, index) => <article className={`event-card${selectedId === event.id ? ' is-selected' : ''}`} data-event-card key={event.id || `${event.title}-${index}`}>
            <button type="button" className="event-card__button" onClick={() => setSelectedId(event.id)} aria-expanded={selectedId === event.id} aria-controls="event-details" aria-label={`View event: ${event.title}`}>
              <CardCover event={event} /><span className="event-card__content">{event.date && <span className="event-card__date">{event.date}</span>}<span className="event-card__title">{event.title}</span>{(event.summary || event.description) && <span className="event-card__summary">{event.summary || event.description}</span>}</span>
            </button>
            <span className="event-card__open" aria-hidden="true">{selectedId === event.id ? 'Selected ↑' : 'Explore event ↗'}</span>
          </article>)}
        </div>
        <div className="events-carousel__footer"><span aria-live="polite">{String(activeIndex + 1).padStart(2, '0')} / {String(events.length).padStart(2, '0')}</span><span>Swipe or use the arrows to browse</span></div>
      </>}
      {selected && <EventDetails event={selected} eventMediaEditor={eventMediaEditor} />}
    </div>
  </section>;
}
