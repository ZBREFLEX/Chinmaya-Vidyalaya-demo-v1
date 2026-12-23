import { Children, createContext, cloneElement, isValidElement, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { publicApi } from '../services/publicApi';

const SiteContentContext = createContext(null);
const WebsiteEditorContext = createContext(null);

const isImageContentId = id => id === 'hero_image' || id === 'kindergarten_image' || id === 'approach_image' || id === 'achievement_feature_image' || id === 'about_image' || id === 'about_principal_image' || id === 'footer_logo' || /^campus_gallery_(discover|play|create)$/.test(id) || /^event\.[a-zA-Z0-9:_-]+\.image$/.test(id) || /^about\.milestone\.\d+\.image$/.test(id) || /^about_staff_[a-zA-Z0-9_-]+_image$/.test(id) || /^about_uniform_[a-zA-Z0-9_-]+_image$/.test(id);
const isHomePreviewImageId = id => ['kindergarten_image', 'approach_image', 'achievement_feature_image', 'campus_gallery_discover', 'campus_gallery_play', 'campus_gallery_create', 'about_image', 'about_principal_image'].includes(id) || /^about\.milestone\.\d+\.image$/.test(id) || /^about_staff_[a-zA-Z0-9_-]+_image$/.test(id) || /^about_uniform_[a-zA-Z0-9_-]+_image$/.test(id);
const isHeroButtonId = id => id === 'hero_enquiry_button' || id === 'hero_admission_button';
const isEnquiryModalTextId = id => /^enquiry_modal_(eyebrow|title|description|parent_label|phone_label|student_label|class_label|note|submit_button)$/.test(id);
const isEnquiryModalListId = id => id === 'enquiry_modal_classes';
const isEventMediaListId = id => /^event\.[a-zA-Z0-9:_-]+\.media$/.test(id);
const isEventEditableId = id => /^event\.[a-zA-Z0-9:_-]+\.(heading|category|title|venue|date|time|description|registration)$/.test(id);
const isAchievementEditableId = id => /^achievement\.\d+\.(title|detail|image)$/.test(id);
const isCampusLifeEditableId = id => /^campus\.life\.(text|button)\.[a-z0-9-]+$/.test(id);
const isIncampusEditableId = id => /^visual\.page\.(incampus|contact|admissions)\.(text|button|image)\.\d+$/.test(id);
const isEditableContentId = id => id === 'hero_heading' || id === 'events_enabled' || id === 'home_achievements' || id === 'academic_combinations' || id === 'academic_resources' || id === 'academic_results' || id === 'cbse_documents' || id === 'admission_documents' || id === 'admission_prospectus' || id === 'site_contact_details' || id === 'social_links' || id === 'campus_life_stories' || id === 'campus_life_page' || isCampusLifeEditableId(id) || isIncampusEditableId(id) || isImageContentId(id) || isAchievementEditableId(id) || isHeroButtonId(id) || isEnquiryModalTextId(id) || isEnquiryModalListId(id) || isEventMediaListId(id) || isEventEditableId(id);

export function SiteContentProvider({ children }) {
  const [published, setPublished] = useState({});
  useEffect(() => { let active = true; publicApi.getWebsiteContent().then(data => { if (active) setPublished(data); }); return () => { active = false; }; }, []);
  return <SiteContentContext.Provider value={published}>{children}</SiteContentContext.Provider>;
}

export function WebsiteEditorProvider({ initialDraft, editableIds, children }) {
  const published = useContext(SiteContentContext) || {};
  const [draft, setDraft] = useState(initialDraft || {});
  const [hovered, setHovered] = useState(null);
  const [selected, setSelected] = useState(null);
  const [previewOnly, setPreviewOnly] = useState(false);
  const hoverTimeout = useRef(null);
  const update = useCallback((id, value) => setDraft(current => ({ ...current, [id]: value })), []);
  const getValue = useCallback((id, fallback) => draft[id] ?? published[id] ?? fallback, [draft, published]);
  const showHover = useCallback(element => { window.clearTimeout(hoverTimeout.current); setHovered(element); }, []);
  const clearHover = useCallback(() => { window.clearTimeout(hoverTimeout.current); hoverTimeout.current = window.setTimeout(() => setHovered(null), 180); }, []);
  const value = useMemo(() => ({ draft, setDraft, getValue, update, hovered, setHovered, showHover, clearHover, selected, setSelected, previewOnly, setPreviewOnly, editableIds }), [draft, getValue, update, hovered, showHover, clearHover, selected, previewOnly, editableIds]);
  return <WebsiteEditorContext.Provider value={value}>{children}</WebsiteEditorContext.Provider>;
}

export function useWebsiteValue(id, fallback) {
  const editor = useContext(WebsiteEditorContext);
  const published = useContext(SiteContentContext) || {};
  if (!isEditableContentId(id)) return fallback;
  if (editor) return editor.getValue(id, fallback);
  return published[id] ?? fallback;
}

export function useWebsiteEditor() { return useContext(WebsiteEditorContext); }
export function usePublishedWebsiteContent() { return useContext(SiteContentContext) || {}; }

export function SiteEditable({ id, type = 'text', value, children, className = '', renderValue = true }) {
  const editor = useContext(WebsiteEditorContext);
  const published = useContext(SiteContentContext) || {};
  if (!((id === 'hero_heading' && type === 'text') || (isCampusLifeEditableId(id) && ((id.includes('.text.') && type === 'text') || (id.includes('.button.') && type === 'button'))) || (isIncampusEditableId(id) && ((id.includes('.text.') && type === 'text') || (id.includes('.button.') && type === 'button') || (id.includes('.image.') && type === 'image'))) || (isEnquiryModalTextId(id) && type === 'text') || (isAchievementEditableId(id) && id.endsWith('.image') && type === 'image') || (isAchievementEditableId(id) && !id.endsWith('.image') && type === 'text') || (isHeroButtonId(id) && type === 'button') || (isEventEditableId(id) && id.endsWith('.registration') && type === 'button') || (isEventEditableId(id) && !id.endsWith('.registration') && type === 'text') || (isEnquiryModalListId(id) && type === 'list') || (type === 'image' && isImageContentId(id)))) return children;
  if (!isValidElement(children)) return children;
  const target = children;
  const fallback = value ?? (type === 'button' ? { text: typeof target.props.children === 'string' ? target.props.children : '', href: target.props.href || '' } : type === 'image' ? { src: target.props.src, alt: target.props.alt || '' } : target.props.children);
  const currentValue = editor ? editor.getValue(id, fallback) : published[id] ?? fallback;
  const getHoverTarget = event => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const heroDesktopImage = id === 'hero_image' && !event.currentTarget.closest('.website-editor-viewport--mobile') && !window.matchMedia('(max-width: 900px)').matches;
    const localRect = heroDesktopImage
      ? { top: bounds.top, right: bounds.right, bottom: bounds.bottom, left: bounds.left + bounds.width * .34, width: bounds.width * .66, height: bounds.height }
      : bounds;
    const frameRect = event.currentTarget.ownerDocument.defaultView?.frameElement?.getBoundingClientRect();
    const rect = frameRect ? { ...localRect, top: localRect.top + frameRect.top, right: localRect.right + frameRect.left, bottom: localRect.bottom + frameRect.top, left: localRect.left + frameRect.left } : localRect;
    return { id, type, rect, value: currentValue };
  };
  const onHover = event => editor?.showHover(getHoverTarget(event));
  const stopSiteAction = event => { event.preventDefault(); event.stopPropagation(); };
  const nextProps = {};
  nextProps['data-website-content-id'] = id;
  if (type === 'text' && renderValue && typeof currentValue === 'string') nextProps.children = currentValue;
  if (type === 'image' && currentValue && typeof currentValue === 'object') {
    if (currentValue.src) nextProps.src = currentValue.src;
    if (currentValue.src && currentValue.src !== target.props.src) nextProps.srcSet = undefined;
  }
  if (type === 'image' && currentValue && typeof currentValue === 'object') nextProps.alt = currentValue.alt ?? target.props.alt;
  if (type === 'button' && currentValue && typeof currentValue === 'object') {
    if ('href' in target.props && currentValue.href) nextProps.href = currentValue.href;
    const originalChildren = Children.toArray(target.props.children);
    if (originalChildren.length && typeof originalChildren[0] === 'string') {
      originalChildren[0] = `${currentValue.text || ''} `;
      nextProps.children = originalChildren;
    } else if (typeof target.props.children === 'string') nextProps.children = currentValue.text || '';
  }
  if (type === 'list' && Array.isArray(currentValue)) {
    const placeholder = Children.toArray(target.props.children)[0];
    nextProps.children = [placeholder, ...currentValue.map(option => <option key={option} value={option}>{option}</option>)];
  }
  const canEdit = editor && (!editor.editableIds || editor.editableIds.some(allowed => allowed === id || (allowed === 'event.*' && isEventEditableId(id)) || (allowed === 'achievement.*' && isAchievementEditableId(id)) || (allowed === 'home-images.*' && isHomePreviewImageId(id))));
  if (canEdit && !editor.previewOnly) {
    nextProps.className = `${target.props.className || ''} website-editable-target ${className}`.trim();
    nextProps['data-website-editable'] = id;
    nextProps['data-website-selected'] = editor.selected?.id === id ? 'true' : undefined;
    if (target.type !== 'a' && target.type !== 'button' && target.props.tabIndex === undefined) nextProps.tabIndex = 0;
    nextProps.onMouseEnter = event => { target.props.onMouseEnter?.(event); onHover(event); };
    nextProps.onMouseLeave = event => { target.props.onMouseLeave?.(event); if (event.relatedTarget?.closest?.('.website-editor-floating-toolbar')) return; editor.clearHover(); };
    nextProps.onFocus = event => { target.props.onFocus?.(event); onHover(event); };
    nextProps.onClickCapture = stopSiteAction;
    nextProps.onDoubleClickCapture = event => {
      stopSiteAction(event);
      const selectedTarget = getHoverTarget(event);
      editor.showHover(selectedTarget);
      editor.setSelected(selectedTarget);
    };
    nextProps.onAuxClickCapture = stopSiteAction;
    nextProps.onPointerDownCapture = event => { if (event.button === 0) event.preventDefault(); };
  }
  return cloneElement(target, nextProps);
}

export function PublishedVisualContent({ page }) {
  const content = usePublishedWebsiteContent();
  useEffect(() => {
    const root = document.body;
    const apply = () => {
      let textIndex = 0;
      let buttonIndex = 0;
      root.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,dt,dd,figcaption,summary,span,strong,small,label,a,button').forEach(element => {
        if (element.closest('.navbar,.enquiry-dialog,.skip-link,[data-website-content-id]') || element.children.length || !element.textContent.trim() || element.closest('[aria-hidden="true"]')) return;
        const fallback = element.dataset.visualFallback ?? element.textContent.trim();
        element.dataset.visualFallback = fallback;
        if (element.matches('a')) {
          const value = content[`visual.page.${page}.button.${++buttonIndex}`];
          if (value && typeof value.text === 'string' && element.textContent !== value.text) element.textContent = value.text;
          if (element.tagName === 'A' && value?.href && element.getAttribute('href') !== value.href) element.setAttribute('href', value.href);
          return;
        }
        const value = content[`visual.page.${page}.text.${++textIndex}`];
        if (typeof value === 'string' && element.textContent !== value) element.textContent = value;
      });
      let imageIndex = 0;
      root.querySelectorAll('img').forEach(element => {
        if (element.closest('.navbar,.enquiry-dialog,.skip-link,[data-website-content-id]') || !element.getAttribute('src')) return;
        const fallbackSrc = element.dataset.visualFallbackSrc ?? element.getAttribute('src');
        const fallbackAlt = element.dataset.visualFallbackAlt ?? element.alt ?? '';
        element.dataset.visualFallbackSrc = fallbackSrc;
        element.dataset.visualFallbackAlt = fallbackAlt;
        const value = content[`visual.page.${page}.image.${++imageIndex}`];
        if (value && typeof value === 'object') {
          if (value.src && element.getAttribute('src') !== value.src) element.setAttribute('src', value.src);
          if (typeof value.alt === 'string') element.alt = value.alt;
        }
      });
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [page, content]);
  return null;
}
