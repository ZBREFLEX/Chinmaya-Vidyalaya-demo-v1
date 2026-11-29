import { useEffect, useMemo, useRef, useState } from 'react';
import { EVENTS_SECTION_ENABLED, HOME_EVENTS } from '../../config/events';
import './EventsSection.css';

const REGISTRATION_URL = '';

function isYouTubeUrl(url = '') {
  return /youtube\.com\/embed|youtu\.be|youtube\.com\/watch/.test(url);
}

function getYouTubeEmbedUrl(url = '') {
  if (url.includes('youtube.com/embed/')) return url;
  const watchMatch = url.match(/[?&]v=([^&]+)/);
  if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}`;
  const shortMatch = url.match(/youtu\.be\/([^?&]+)/);
  if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}`;
  return url;
}

function EventMedia({ item, expanded = false }) {
  if (item.mediaType === 'image' && item.mediaUrl) {
    return (
      <div className={`event-track-card__media${expanded ? ' event-track-card__media--expanded' : ''}`}>
        <img
          src={item.mediaUrl}
          alt={item.mediaAlt || item.title}
          loading="lazy"
        />
      </div>
    );
  }

  if (item.mediaType === 'video' && item.mediaUrl) {
    return (
      <div className={`event-track-card__media event-track-card__media--video${expanded ? ' event-track-card__media--expanded' : ''}`}>
        {isYouTubeUrl(item.mediaUrl) ? (
          <iframe
            src={getYouTubeEmbedUrl(item.mediaUrl)}
            title={item.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        ) : (
          <video
            src={item.mediaUrl}
            poster={item.posterUrl}
            controls={expanded}
            muted={!expanded}
            preload="metadata"
          />
        )}
      </div>
    );
  }

  return null;
}

export default function EventsSection() {
  const publishedEvents = useMemo(
    () =>
      HOME_EVENTS.filter(
        (item) => item.published === true && item.enabled !== false
      ).sort((a, b) => (a.order ?? 999) - (b.order ?? 999)),
    []
  );

  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [expandedEvent, setExpandedEvent] = useState(null);
  const marqueeRef = useRef(null);
  const dragStartXRef = useRef(0);
  const dragStartScrollRef = useRef(0);
  const dragMovedRef = useRef(false);

  useEffect(() => {
    const marquee = marqueeRef.current;
    if (
      !marquee ||
      publishedEvents.length < 2 ||
      window.matchMedia('(max-width: 767px)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return undefined;
    let frameId;
    let previousTime = 0;
    const advance = (time) => {
      if (previousTime && !isPaused && !isDragging && !expandedEvent) {
        const loopWidth = marquee.scrollWidth / 2;
        marquee.scrollLeft += (32 * (time - previousTime)) / 1000;
        if (loopWidth > 0 && marquee.scrollLeft >= loopWidth) marquee.scrollLeft -= loopWidth;
      }
      previousTime = time;
      frameId = window.requestAnimationFrame(advance);
    };
    frameId = window.requestAnimationFrame(advance);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPaused, isDragging, expandedEvent, publishedEvents.length]);

  if (!EVENTS_SECTION_ENABLED || publishedEvents.length === 0) {
    return null;
  }


  const handleOpen = (item) => {
    if (dragMovedRef.current) return;
    setExpandedEvent((current) => current?.id === item.id ? null : item);
  };

  const handlePointerDown = (event) => {
    if (!marqueeRef.current) return;
    if (event.target.closest('a')) return;
    marqueeRef.current.setPointerCapture(event.pointerId);
    dragStartXRef.current = event.clientX;
    dragStartScrollRef.current = marqueeRef.current.scrollLeft;
    dragMovedRef.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (event) => {
    if (!isDragging || !marqueeRef.current) return;
    const deltaX = event.clientX - dragStartXRef.current;
    if (Math.abs(deltaX) > 6) {
      dragMovedRef.current = true;
    }
    let nextScrollLeft = dragStartScrollRef.current - deltaX;
    if (window.matchMedia('(max-width: 767px)').matches) {
      nextScrollLeft = Math.max(0, Math.min(nextScrollLeft, marqueeRef.current.scrollWidth - marqueeRef.current.clientWidth));
    } else {
      const loopWidth = marqueeRef.current.scrollWidth / 2;
      if (loopWidth > 0) nextScrollLeft = ((nextScrollLeft % loopWidth) + loopWidth) % loopWidth;
    }
    marqueeRef.current.scrollLeft = nextScrollLeft;
  };

  const handleCarouselScroll = () => {
    const marquee = marqueeRef.current;
    const firstCard = marquee?.querySelector('.event-track-card:not(.event-track-card--duplicate)');
    if (!marquee || !firstCard) return;
    const styles = window.getComputedStyle(firstCard);
    const step = firstCard.getBoundingClientRect().width + (parseFloat(styles.marginRight) || 0);
    if (step > 0) setActiveSlide(Math.min(publishedEvents.length - 1, Math.round(marquee.scrollLeft / step)));
  };

  const goToSlide = (index) => {
    const marquee = marqueeRef.current;
    const firstCard = marquee?.querySelector('.event-track-card:not(.event-track-card--duplicate)');
    if (!marquee || !firstCard) return;
    const styles = window.getComputedStyle(firstCard);
    const step = firstCard.getBoundingClientRect().width + (parseFloat(styles.marginRight) || 0);
    marquee.scrollTo({ left: Math.min(index * step, marquee.scrollWidth - marquee.clientWidth), behavior: 'smooth' });
    setActiveSlide(index);
    setIsPaused(true);
    window.setTimeout(() => setIsPaused(false), 1100);
  };

  const handlePointerEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    window.setTimeout(() => {
      dragMovedRef.current = false;
    }, 50);
  };

  const renderCard = (item, keyPrefix, isDuplicate = false) => (
    <article
      key={`${keyPrefix}-${item.id}`}
      className={`event-track-card${isDuplicate ? ' event-track-card--duplicate' : ''}`}
      aria-hidden={isDuplicate || undefined}
    >
      <button
        type="button"
        className="event-track-card__trigger"
        onClick={() => handleOpen(item)}
        tabIndex={isDuplicate ? -1 : 0}
        aria-label={`View details for ${item.title}`}
        aria-expanded={expandedEvent?.id === item.id}
        aria-controls="event-details"
      >
        <EventMedia item={item} />
        <div className="event-track-card__body">
          <div className="event-track-card__meta">
            {item.category && (
              <span className="event-track-card__category">{item.category}</span>
            )}
            {item.date && (
              <span className="event-track-card__date">{item.date}</span>
            )}
          </div>
          <h3 className="event-track-card__title">{item.title}</h3>
          {item.description && (
            <p className="event-track-card__summary">{item.description}</p>
          )}
        </div>
      </button>
      <button
        type="button"
        className="event-track-card__more"
        aria-expanded={expandedEvent?.id === item.id}
        aria-controls="event-details"
        tabIndex={isDuplicate ? -1 : 0}
        onClick={() => handleOpen(item)}
      >
        {expandedEvent?.id === item.id ? 'View less' : 'View more'}
        <span aria-hidden="true">{expandedEvent?.id === item.id ? '↑' : '↓'}</span>
      </button>
    </article>
  );

  return (
    <section
      className="events-section"
      id="events"
      aria-labelledby="events-heading"
    >
      <div className="section-shell">
        <div className="events-section__header">
          <span className="eyebrow">EVENTS &amp; HIGHLIGHTS</span>
          <h2 id="events-heading">School Events &amp; Activities</h2>
          <p className="events-section__subtitle">
            Discover the events and activities happening at Chinmaya Vidyalaya.
          </p>
          <a
            className={`events-section__register${REGISTRATION_URL ? '' : ' is-disabled'}`}
            href={REGISTRATION_URL || undefined}
            aria-disabled={!REGISTRATION_URL}
            onClick={(event) => {
              if (!REGISTRATION_URL) event.preventDefault();
            }}
          >
            Register Now <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>

      <div
        ref={marqueeRef}
        className={`events-marquee${isPaused || isDragging || expandedEvent ? ' is-paused' : ''}${isDragging ? ' is-dragging' : ''}`}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => {
          setIsPaused(false);
          handlePointerEnd();
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onScroll={handleCarouselScroll}
        onFocus={() => setIsPaused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsPaused(false);
          }
        }}
        role="region"
        aria-label="School events carousel"
      >
        <div className="events-marquee__track">
          {publishedEvents.map((item) => renderCard(item, 'primary', false))}
          {publishedEvents.map((item) => renderCard(item, 'dup', true))}
        </div>
      </div>

      <div
        className="events-carousel-controls"
        aria-label="Event carousel controls"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setIsPaused(false);
        }}
      >
        <button
          type="button"
          className="events-carousel-controls__arrow"
          aria-label="Previous event"
          onClick={() => goToSlide((activeSlide - 1 + publishedEvents.length) % publishedEvents.length)}
        >
          <span aria-hidden="true">←</span>
        </button>
        <div className="events-carousel-controls__progress" role="group" aria-label="Choose event">
          {publishedEvents.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={`events-carousel-controls__dot${index === activeSlide ? ' is-active' : ''}`}
              aria-label={`Show event ${index + 1} of ${publishedEvents.length}: ${item.title}`}
              aria-current={index === activeSlide ? 'step' : undefined}
              onClick={() => goToSlide(index)}
            />
          ))}
        </div>
        <span className="events-carousel-controls__count" aria-live="polite">
          {String(activeSlide + 1).padStart(2, '0')} / {String(publishedEvents.length).padStart(2, '0')}
        </span>
        <button
          type="button"
          className="events-carousel-controls__arrow"
          aria-label="Next event"
          onClick={() => goToSlide((activeSlide + 1) % publishedEvents.length)}
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>

      {expandedEvent && (
        <section className="event-details" id="event-details" aria-labelledby="expanded-event-title" key={expandedEvent.id}>
          <div className="event-details__inner">
            <div className="event-details__media"><EventMedia item={expandedEvent} expanded /></div>
            <div className="event-details__body">
              <div className="event-track-card__meta">
                {expandedEvent.category && <span className="event-track-card__category">{expandedEvent.category}</span>}
                {expandedEvent.date && <span className="event-track-card__date">{expandedEvent.date}</span>}
              </div>
              <h3 id="expanded-event-title" className="event-expanded-title">{expandedEvent.title}</h3>
              <p className="event-expanded-description">{expandedEvent.fullDescription || expandedEvent.description || 'More event information will be added soon.'}</p>
              {Array.isArray(expandedEvent.additionalMedia) && expandedEvent.additionalMedia.length > 0 && (
                <div className="event-expanded-gallery">
                  {expandedEvent.additionalMedia.map((media, idx) => (
                    <EventMedia key={`${expandedEvent.id}-media-${idx}`} item={{ ...media, title: expandedEvent.title }} expanded />
                  ))}
                </div>
              )}
              <div className="event-expanded-register">
                <p className="event-expanded-register__note">{expandedEvent.registrationNote || 'Interested in participating? Register using the link below.'}</p>
                {(() => {
                  const registrationUrl = expandedEvent.registrationUrl || REGISTRATION_URL;
                  return (
                    <a href={registrationUrl || undefined} aria-disabled={!registrationUrl} className={`event-expanded-register__btn${registrationUrl ? '' : ' is-disabled'}`} onClick={(event) => { if (!registrationUrl) event.preventDefault(); }}>
                      Register for this event <span aria-hidden="true">?</span>
                    </a>
                  );
                })()}
              </div>
            </div>
          </div>
        </section>
      )}
    </section>
  );
}
