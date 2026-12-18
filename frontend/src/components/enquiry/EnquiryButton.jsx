import { useContext } from 'react';
import { EnquiryContext } from './EnquiryContext';

export default function EnquiryButton({ children, className, onClick, href = '#enquiry', ...elementProps }) {
  const openEnquiry = useContext(EnquiryContext);
  if (href && href !== '#enquiry') return <a {...elementProps} href={href} className={className} onClick={onClick}>{children}</a>;
  return <button {...elementProps} type="button" className={className} aria-haspopup="dialog" onClick={event => {
    onClick?.(event);
    openEnquiry(event.currentTarget);
  }}>{children}</button>;
}
