import { useMemo, useRef, useState } from 'react';
import { EVENTS_SECTION_ENABLED, HOME_EVENTS } from '../../config/events';
import './EventsSection.css';

const REGISTRATION_URL = 'https://forms.gle/t2xNLsJMTPUXdngg7';

function Poster({ src, title, className = '' }) {
  if (!src) return null;
  return <a className={`event-poster ${className}`} href={src} target="_blank" rel="noreferrer" aria-label={`Open the full ${title} poster in a new tab`}>
    <img src={src} alt={`${title} event poster`} loading="lazy" />
    <span className="event-poster__hint">View full poster ↗</span>
  </a>;
}

function CardCover({ event }) {
  if (event.posterUrl) return <div className="event-card__cover event-card__cover--poster"><img src={event.posterUrl} alt="" loading="lazy" />{event.videoUrl && <span className="event-card__video-badge"><span aria-hidden="true">▶</span> Video available</span>}</div>;
  if (event.videoUrl && event.videoPoster) return <div className="event-card__cover"><img src={event.videoPoster} alt="" loading="lazy" /><span className="event-card__video-badge">▶ Video</span></div>;
  if (event.videoUrl) return <div className="event-card__cover event-card__cover--video"><video src={event.videoUrl} muted playsInline preload="metadata" aria-label={`${event.title} video preview`} /><span className="event-card__video-badge">▶ Video</span></div>;
  return <div className="event-card__cover event-card__cover--empty" aria-hidden="true">School event</div>;
}

function EventDetails({ event }) {
  const posterUrl = event.posterUrl || (event.mediaType === 'image' ? event.mediaUrl : '');
  const videoUrl = event.videoUrl || (event.mediaType === 'video' ? event.mediaUrl : '');
  return <section className={`event-details${posterUrl && videoUrl ? ' event-details--poster-video' : posterUrl ? ' event-details--poster-only' : ' event-details--video-only'}`} id="event-details" aria-labelledby="event-details-title">
    <div className="event-details__poster-column">
      {posterUrl ? <Poster src={posterUrl} title={event.title} className="event-poster--large" /> : videoUrl ? <video className="event-details__video event-details__video--poster-only" src={videoUrl} poster={event.videoPoster} controls playsInline preload="metadata">Your browser does not support the video element.</video> : null}
    </div>
    <div className="event-details__copy-column">
      <h2 className="alumnova-typewriter">ALUMNOVA 2026</h2>
      {event.category && <span className="event-details__category">{event.category}</span>}
      <a className="events-section__register event-details__register" href={REGISTRATION_URL} target="_blank" rel="noreferrer">
        Registration Form for Alumnova <span aria-hidden="true">↗</span>
      </a>
      <h3 id="event-details-title">{event.title}</h3>
      {(event.date || event.time || event.venue) && <dl className="event-details__facts">
        {event.venue && <div><dt>Venue</dt><dd>{event.venue}</dd></div>}
        {event.date && <div><dt>Date</dt><dd>{event.date}</dd></div>}
        {event.time && <div><dt>Time</dt><dd>{event.time}</dd></div>}
      </dl>}
      {(event.fullDescription || event.summary || event.description) && <p className="event-details__description">{event.fullDescription || event.summary || event.description}</p>}
    </div>
    {videoUrl && posterUrl && <div className="event-details__video-column">
      <video className="event-details__video" src={videoUrl} poster={event.videoPoster} controls playsInline preload="metadata">Your browser does not support the video element.</video>
      <div className="event-details__thumbnails" aria-label="Event media">
        <a href={posterUrl} target="_blank" rel="noreferrer" aria-label="Open full event poster"><img src={posterUrl} alt="" loading="lazy" /><span>Poster</span></a>
        <a href={videoUrl} target="_blank" rel="noreferrer" aria-label="Open event video in a new tab"><video src={videoUrl} muted playsInline preload="metadata" aria-hidden="true" /><span>Video</span></a>
      </div>
    </div>}
  </section>;
}

export default function EventsSection() {
  const events = useMemo(() => HOME_EVENTS.filter(event => event.published === true && event.enabled !== false && event.title?.trim()).sort((a, b) => (a.order ?? 999) - (b.order ?? 999)), []);
  const [selectedId, setSelectedId] = useState(() => events[0]?.id ?? null);
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef(null);
  const selected = events.find(event => event.id === selectedId);
  if (!EVENTS_SECTION_ENABLED || !events.length) return null;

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
        <div className="events-section__heading-row"><h2 id="events-heading">School Events &amp; <span>Activities</span></h2></div>
        <p className="events-section__subtitle">Discover the events and activities happening at Chinmaya Vidyalaya.</p>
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
      {selected && <EventDetails event={selected} />}
    </div>
  </section>;
}
