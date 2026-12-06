import { SOCIAL_PLATFORMS } from '../../config/social';
import './FloatingSocialBar.css';

function SocialIcon({ id }) {
  switch (id) {
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
          <path d="m10 15 5-3-5-3v6Z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    default:
      return null;
  }
}

export default function FloatingSocialBar({ variant = 'floating' }) {
  const isInline = variant === 'footer' || variant === 'mobile-nav';
  const navClass =
    variant === 'footer'
      ? 'social-bar social-bar--footer'
      : variant === 'mobile-nav'
        ? 'social-bar social-bar--mobile-nav'
        : 'floating-social-bar';

  return (
    <nav
      className={navClass}
      aria-label="Social media links"
    >
      {SOCIAL_PLATFORMS.map((platform) => (
        <a
          key={platform.id}
          href={platform.url || '#'}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={platform.ariaLabel}
          className={isInline ? 'social-bar__link' : 'floating-social-bar__link'}
          style={{ '--social-brand-color': platform.brandColor }}
          onClick={(event) => {
            if (!platform.url) {
              event.preventDefault();
            }
          }}
        >
          <SocialIcon id={platform.id} />
          {!isInline && (
            <span className="floating-social-bar__tooltip" role="tooltip">
              {platform.name}
            </span>
          )}
        </a>
      ))}
    </nav>
  );
}

