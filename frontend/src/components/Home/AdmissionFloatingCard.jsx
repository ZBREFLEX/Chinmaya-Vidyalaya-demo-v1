/*
import { useEffect, useState } from 'react';
import './AdmissionFloatingCard.css';

const ADMISSION_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLScu9shhq1DoX-A0VIMD3wjw_0_7Z7n8GES8q85Xjm92yZhuNg/viewform';

const SESSION_SHOWN_KEY = 'cv_admission_card_shown';
const SESSION_DISMISSED_KEY = 'cv_admission_card_dismissed';

export default function AdmissionFloatingCard() {
  const [status, setStatus] = useState(() => {
    try {
      if (sessionStorage.getItem(SESSION_DISMISSED_KEY) === 'true') {
        return 'minimized';
      }
      if (sessionStorage.getItem(SESSION_SHOWN_KEY) === 'true') {
        return 'open';
      }
    } catch {
      // Ignore storage access errors
    }
    return 'hidden';
  });

  const [playGlow, setPlayGlow] = useState(false);
  const [showSubtext, setShowSubtext] = useState(false);

  useEffect(() => {
    if (status !== 'minimized') {
      return undefined;
    }

    const interval = window.setInterval(() => {
      setShowSubtext((prev) => !prev);
    }, 2000);

    return () => window.clearInterval(interval);
  }, [status]);

  useEffect(() => {
    if (status !== 'hidden') {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setStatus('open');
      setPlayGlow(true);
      try {
        sessionStorage.setItem(SESSION_SHOWN_KEY, 'true');
      } catch {
        // Ignore storage access errors
      }
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [status]);

  const handleClose = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setStatus('minimized');
    setPlayGlow(false);
    try {
      sessionStorage.setItem(SESSION_DISMISSED_KEY, 'true');
    } catch {
      // Ignore storage access errors
    }
  };

  const handleReopen = () => {
    setStatus('open');
    setPlayGlow(false);
    try {
      sessionStorage.setItem(SESSION_DISMISSED_KEY, 'false');
    } catch {
      // Ignore storage access errors
    }
  };

  if (status === 'hidden') {
    return null;
  }

  if (status === 'minimized') {
    return (
      <button
        type="button"
        className="admission-minimized-tab"
        onClick={handleReopen}
        aria-label="Open Online Admissions registration card"
      >
        <span className="admission-minimized-tab__dot" aria-hidden="true" />
        <span className="admission-minimized-tab__text">
          <span className="admission-minimized-tab__label">
            Online
            <br />
            Admissions
          </span>
          <span
            className={`admission-minimized-tab__sub${showSubtext ? ' is-visible' : ''}`}
          >
            Registration Open · Don&apos;t miss out!
          </span>
        </span>
      </button>
    );
  }

  return (
    <aside
      className={`admission-floating-card${playGlow ? ' admission-floating-card--glow' : ''}`}
      aria-label="Online Admissions Registration"
    >
      <button
        type="button"
        className="admission-floating-card__close"
        onClick={handleClose}
        aria-label="Minimize admission registration card"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      <a
        href={ADMISSION_FORM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="admission-floating-card__link"
      >
        <span className="admission-floating-card__eyebrow">ONLINE ADMISSIONS</span>
        <h2 className="admission-floating-card__title">
          Give your child a brighter beginning.
        </h2>
        <p className="admission-floating-card__subtitle">
          Register online for admission at Chinmaya Vidyalaya, Thrissur.
        </p>

        <div className="admission-floating-card__steps">
          <ul>
            <li>Complete the registration form.</li>
            <li>Our office will contact you for further procedures.</li>
          </ul>
        </div>

        <span className="admission-floating-card__cta">
          Register for Admission <span aria-hidden="true">→</span>
        </span>
      </a>
    </aside>
  );
}
*/
