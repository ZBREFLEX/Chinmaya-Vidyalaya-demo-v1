import { useEffect, useRef } from 'react';
import { EnquiryContext } from './EnquiryContext';
import { admissionClasses, buildEnquiryUrl } from './enquiryMessage';
import { SiteEditable, useWebsiteValue } from '../../content/SiteContentContext';
import { whatsappNumber, schoolEmail, schoolPhone } from '../../config/contact';
import './Enquiry.css';

export default function EnquiryProvider({ children }) {
  const dialog = useRef(null);
  const trigger = useRef(null);
  const previousOverflow = useRef('');
  const modalEyebrow = useWebsiteValue('enquiry_modal_eyebrow', 'Admissions');
  const modalTitle = useWebsiteValue('enquiry_modal_title', 'A brighter beginning.');
  const modalDescription = useWebsiteValue('enquiry_modal_description', 'Tell us a little about your family. We’ll prepare your admission enquiry on WhatsApp.');
  const parentLabel = useWebsiteValue('enquiry_modal_parent_label', 'Parent / guardian name');
  const phoneLabel = useWebsiteValue('enquiry_modal_phone_label', 'Parent contact number');
  const studentLabel = useWebsiteValue('enquiry_modal_student_label', 'Student name');
  const classLabel = useWebsiteValue('enquiry_modal_class_label', 'Class applying for');
  const modalNote = useWebsiteValue('enquiry_modal_note', 'You can review the message in WhatsApp before sending it to the school.');
  const submitLabel = useWebsiteValue('enquiry_modal_submit_button', 'Continue to WhatsApp');
  const classes = useWebsiteValue('enquiry_modal_classes', admissionClasses);
  const contactDetails = useWebsiteValue('site_contact_details', { email: schoolEmail, whatsappNumber, schoolPhone });

  function openEnquiry(button) {
    if (dialog.current.open) return;
    trigger.current = button;
    previousOverflow.current = document.body.style.overflow;
    dialog.current.showModal();
    dialog.current.querySelector('input').focus();
    document.body.style.overflow = 'hidden';
  }

  function restorePage() {
    document.body.style.overflow = previousOverflow.current;
    const returnTarget = trigger.current?.getClientRects().length ? trigger.current : document.querySelector('.navbar__enquire');
    returnTarget?.focus();
  }

  useEffect(() => () => {
    if (dialog.current?.open) document.body.style.overflow = previousOverflow.current;
  }, []);

  function submitEnquiry(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    window.location.assign(buildEnquiryUrl(values, contactDetails.whatsappNumber));
  }

  return <EnquiryContext.Provider value={openEnquiry}>
    {children}
    <dialog ref={dialog} className="enquiry-dialog" aria-labelledby="enquiry-title" aria-describedby="enquiry-description" onClose={restorePage}>
      <button type="button" className="enquiry-dialog__close" aria-label="Close admission enquiry" onClick={() => dialog.current.close()}>×</button>
      <SiteEditable id="enquiry_modal_eyebrow" value={modalEyebrow}><p className="eyebrow">{modalEyebrow}</p></SiteEditable>
      <SiteEditable id="enquiry_modal_title" value={modalTitle}><h2 id="enquiry-title">{modalTitle}</h2></SiteEditable>
      <SiteEditable id="enquiry_modal_description" value={modalDescription}><p id="enquiry-description">{modalDescription}</p></SiteEditable>
      <form className="enquiry-form" onSubmit={submitEnquiry}>
        <label htmlFor="enquiry-parent"><SiteEditable id="enquiry_modal_parent_label" value={parentLabel}><span>{parentLabel}</span></SiteEditable>
          <input id="enquiry-parent" name="parentName" autoComplete="name" required maxLength={100} pattern=".*\S.*" autoFocus />
        </label>
        <label htmlFor="enquiry-phone"><SiteEditable id="enquiry_modal_phone_label" value={phoneLabel}><span>{phoneLabel}</span></SiteEditable>
          <input id="enquiry-phone" name="phone" type="tel" autoComplete="tel" required maxLength={25} pattern="\+?[0-9\s\(\)\-]{7,25}" title="Enter a phone number with 7 to 25 characters, using digits, spaces, brackets or a leading +." />
        </label>
        <label htmlFor="enquiry-student"><SiteEditable id="enquiry_modal_student_label" value={studentLabel}><span>{studentLabel}</span></SiteEditable>
          <input id="enquiry-student" name="studentName" autoComplete="off" required maxLength={100} pattern=".*\S.*" />
        </label>
        <label htmlFor="enquiry-class"><SiteEditable id="enquiry_modal_class_label" value={classLabel}><span>{classLabel}</span></SiteEditable>
          <SiteEditable id="enquiry_modal_classes" type="list" value={classes}><select id="enquiry-class" name="studentClass" required defaultValue="">
            <option value="" disabled>Select a class</option>
            {classes.map(studentClass => <option key={studentClass}>{studentClass}</option>)}
          </select></SiteEditable>
        </label>
        <SiteEditable id="enquiry_modal_note" value={modalNote}><p className="enquiry-form__note">{modalNote}</p></SiteEditable>
        <button type="submit" className="button button--primary"><SiteEditable id="enquiry_modal_submit_button" value={submitLabel}><span>{submitLabel}</span></SiteEditable> <span aria-hidden="true">⟶</span></button>
      </form>
    </dialog>
  </EnquiryContext.Provider>;
}
