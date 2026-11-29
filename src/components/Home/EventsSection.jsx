import { useEffect, useMemo, useRef, useState } from "react";
import { EVENTS_SECTION_ENABLED, HOME_EVENTS } from "../../config/events";
import logo from "../../assets/images/chinmaya-logo.jpg";
import "./EventsSection.css";

// Slow, steady planetary angular speed (radians per second)
const ORBIT_SPEED_RAD_PER_SEC = 0.14;

function isYouTubeUrl(url = "") {
  return /youtube\.com\/embed|youtu\.be|youtube\.com\/watch/.test(url);
}

function getYouTubeEmbedUrl(url = "") {
  if (url.includes("youtube.com/embed/")) return url;
  const watchMatch = url.match(/[?&]v=([^&]+)/);
  if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}`;
  const shortMatch = url.match(/youtu\.be\/([^?&]+)/);
  if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}`;
  return url;
}

function EventMedia({ item, expanded = false }) {
  if (item.mediaType === "image" && item.mediaUrl) {
    return (
      <div
        className={`event-card__media${expanded ? " event-card__media--expanded" : ""}`}
      >
        <img
          src={item.mediaUrl}
          alt={item.mediaAlt || item.title}
          loading="lazy"
        />
      </div>
    );
  }

  if (item.mediaType === "video" && item.mediaUrl) {
    return (
      <div
        className={`event-card__media event-card__media--video${expanded ? " event-card__media--expanded" : ""}`}
      >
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
      HOME_EVENTS.filter((item) => item.published !== false).sort(
        (a, b) => (a.order ?? 999) - (b.order ?? 999),
      ),
    [],
  );

  const [orbitAngle, setOrbitAngle] = useState(0);
  const [mobileIndex, setMobileIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [expandedEventId, setExpandedEventId] = useState(null);
  const touchStartX = useRef(null);
  const dragStartXRef = useRef(null);
  const dragStartAngleRef = useRef(0);
  const dragMovedRef = useRef(false);
  const lastFrameTimeRef = useRef(null);
  const animFrameRef = useRef(null);

  const total = publishedEvents.length;
  const expandedEvent = useMemo(
    () => publishedEvents.find((item) => item.id === expandedEventId) || null,
    [publishedEvents, expandedEventId],
  );

  useEffect(() => {
    if (
      !EVENTS_SECTION_ENABLED ||
      total <= 1 ||
      isPaused ||
      isDragging ||
      expandedEventId
    ) {
      lastFrameTimeRef.current = null;
      return undefined;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      return undefined;
    }

    const tick = (now) => {
      if (lastFrameTimeRef.current !== null) {
        const dt = Math.min((now - lastFrameTimeRef.current) / 1000, 0.1);
        setOrbitAngle(
          (prev) => (prev + ORBIT_SPEED_RAD_PER_SEC * dt) % (Math.PI * 2),
        );
      }
      lastFrameTimeRef.current = now;
      animFrameRef.current = window.requestAnimationFrame(tick);
    };

    animFrameRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (animFrameRef.current) {
        window.cancelAnimationFrame(animFrameRef.current);
      }
      lastFrameTimeRef.current = null;
    };
  }, [total, isPaused, isDragging, expandedEventId]);

  if (!EVENTS_SECTION_ENABLED || total === 0) {
    return null;
  }

  const handleToggleExpand = (itemId) => {
    if (dragMovedRef.current) return;
    setExpandedEventId((prev) => (prev === itemId ? null : itemId));
  };

  const handleOrbitStep = (direction) => {
    const step = (2 * Math.PI) / total;
    setOrbitAngle(
      (prev) => (prev + direction * step + Math.PI * 2) % (Math.PI * 2),
    );
  };

  const handleOrbitPointerDown = (event) => {
    if (event.target.closest("button")) return;
    dragStartXRef.current = event.clientX;
    dragStartAngleRef.current = orbitAngle;
    dragMovedRef.current = false;
    setIsDragging(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handleOrbitPointerMove = (event) => {
    if (!isDragging || dragStartXRef.current === null) return;
    const deltaX = event.clientX - dragStartXRef.current;
    if (Math.abs(deltaX) > 6) {
      dragMovedRef.current = true;
    }
    setOrbitAngle(dragStartAngleRef.current - deltaX * 0.005);
  };

  const handleOrbitPointerEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    dragStartXRef.current = null;
    window.setTimeout(() => {
      dragMovedRef.current = false;
    }, 50);
  };

  const handlePrev = () => {
    setMobileIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setMobileIndex((prev) => (prev + 1) % total);
  };

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 40) {
      if (delta > 0) {
        handlePrev();
      } else {
        handleNext();
      }
    }
  };

  const activeMobileEvent = publishedEvents[mobileIndex];
  const isMobileExpanded = expandedEventId === activeMobileEvent.id;

  return (
    <section
      className="events-section"
      id="events"
      aria-labelledby="events-heading"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="section-shell">
        <div className="events-section__header">
          <span className="eyebrow">EVENTS &amp; HIGHLIGHTS</span>
          <h2 id="events-heading">
            Moments from <span>our campus.</span>
          </h2>
        </div>

        {/* Desktop & Tablet: Continuous Interactive Horizontal Elliptical Orbit */}
        <div
          className={`events-orbit-stage${isDragging ? " is-dragging" : ""}`}
          aria-label="Campus events orbit"
          onPointerDown={handleOrbitPointerDown}
          onPointerMove={handleOrbitPointerMove}
          onPointerUp={handleOrbitPointerEnd}
          onPointerCancel={handleOrbitPointerEnd}
        >
          <div className="events-orbit-ring" aria-hidden="true" />

          <div className="events-orbit-center">
            <img src={logo} alt="Chinmaya Vidyalaya official logo" />
          </div>

          {total > 1 && (
            <div
              className="events-orbit-controls"
              aria-label="Orbit navigation"
            >
              <button
                type="button"
                className="events-orbit-nav-btn"
                onClick={() => handleOrbitStep(-1)}
                aria-label="Rotate orbit backward"
              >
                ←
              </button>
              <button
                type="button"
                className="events-orbit-nav-btn"
                onClick={() => handleOrbitStep(1)}
                aria-label="Rotate orbit forward"
              >
                →
              </button>
            </div>
          )}

          {publishedEvents.map((item, index) => {
            const angle =
              (index * 2 * Math.PI) / total + Math.PI / 2 - orbitAngle;
            const x = Math.cos(angle);
            const y = Math.sin(angle);
            const isFront = y > 0.65;
            const isSelected = expandedEventId === item.id;
            const isTextFirst = index % 2 === 1;

            return (
              <article
                key={item.id}
                className={`orbit-card${isFront || isSelected ? " is-featured" : ""}${isTextFirst ? " orbit-card--text-first" : ""}`}
                style={{
                  "--orbit-x": x.toFixed(4),
                  "--orbit-y": y.toFixed(4),
                  zIndex: isSelected ? 25 : Math.round(12 + y * 8),
                }}
              >
                {!isTextFirst && <EventMedia item={item} />}
                <div className="orbit-card__body">
                  <div className="orbit-card__meta">
                    {item.category && (
                      <span className="orbit-card__category">
                        {item.category}
                      </span>
                    )}
                    {item.date && (
                      <span className="orbit-card__date">{item.date}</span>
                    )}
                  </div>
                  <h3 className="orbit-card__title">{item.title}</h3>
                  {item.description && (
                    <p className="orbit-card__description">
                      {item.description}
                    </p>
                  )}
                  <button
                    type="button"
                    className="orbit-card__view-more"
                    aria-expanded={isSelected}
                    onClick={() => handleToggleExpand(item.id)}
                  >
                    {isSelected ? (
                      <>
                        Show Less <span aria-hidden="true">↑</span>
                      </>
                    ) : (
                      <>
                        View More <span aria-hidden="true">→</span>
                      </>
                    )}
                  </button>
                </div>
                {isTextFirst && <EventMedia item={item} />}
              </article>
            );
          })}
        </div>

        {/* Mobile: Centered Logo + Swipeable Carousel */}
        <div
          className="events-mobile-stage"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="events-mobile-logo">
            <img src={logo} alt="Chinmaya Vidyalaya official logo" />
          </div>

          <article className="orbit-card is-featured events-mobile-card">
            <EventMedia item={activeMobileEvent} />
            <div className="orbit-card__body">
              <div className="orbit-card__meta">
                {activeMobileEvent.category && (
                  <span className="orbit-card__category">
                    {activeMobileEvent.category}
                  </span>
                )}
                {activeMobileEvent.date && (
                  <span className="orbit-card__date">
                    {activeMobileEvent.date}
                  </span>
                )}
              </div>
              <h3 className="orbit-card__title">{activeMobileEvent.title}</h3>
              {activeMobileEvent.description && (
                <p className="orbit-card__description">
                  {activeMobileEvent.description}
                </p>
              )}
              <button
                type="button"
                className="orbit-card__view-more"
                aria-expanded={isMobileExpanded}
                onClick={() => handleToggleExpand(activeMobileEvent.id)}
              >
                {isMobileExpanded ? (
                  <>
                    Show Less <span aria-hidden="true">↑</span>
                  </>
                ) : (
                  <>
                    View More <span aria-hidden="true">→</span>
                  </>
                )}
              </button>
            </div>
          </article>

          {total > 1 && (
            <div
              className="events-mobile-controls"
              aria-label="Event carousel controls"
            >
              <button
                type="button"
                className="events-mobile-btn"
                onClick={handlePrev}
                aria-label="Previous event"
              >
                ←
              </button>
              <div className="events-mobile-dots">
                {publishedEvents.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`events-mobile-dot${index === mobileIndex ? " is-active" : ""}`}
                    onClick={() => {
                      setMobileIndex(index);
                      if (expandedEventId) {
                        setExpandedEventId(item.id);
                      }
                    }}
                    aria-label={`Show ${item.title}`}
                    aria-current={index === mobileIndex ? "true" : undefined}
                  />
                ))}
              </div>
              <button
                type="button"
                className="events-mobile-btn"
                onClick={handleNext}
                aria-label="Next event"
              >
                →
              </button>
            </div>
          )}
        </div>

        {/* Inline Dropdown-Style Expanded Event Details */}
        <div
          className={`event-inline-collapse${expandedEvent ? " is-open" : ""}`}
          aria-hidden={!expandedEvent}
        >
          <div className="event-inline-collapse__inner">
            {expandedEvent && (
              <div className="event-inline-panel">
                <div className="event-inline-panel__grid">
                  <div className="event-inline-panel__media">
                    <EventMedia item={expandedEvent} expanded />
                  </div>
                  <div className="event-inline-panel__content">
                    <div className="orbit-card__meta">
                      {expandedEvent.category && (
                        <span className="orbit-card__category">
                          {expandedEvent.category}
                        </span>
                      )}
                      {expandedEvent.date && (
                        <span className="orbit-card__date">
                          {expandedEvent.date}
                        </span>
                      )}
                    </div>
                    <h3 className="event-inline-panel__title">
                      {expandedEvent.title}
                    </h3>
                    {expandedEvent.description && (
                      <p className="event-inline-panel__description">
                        {expandedEvent.description}
                      </p>
                    )}
                    <button
                      type="button"
                      className="event-inline-panel__close"
                      onClick={() => setExpandedEventId(null)}
                    >
                      Show Less <span aria-hidden="true">↑</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
