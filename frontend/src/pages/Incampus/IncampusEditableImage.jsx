import { SiteEditable, useWebsiteEditor, useWebsiteValue } from '../../content/SiteContentContext';

function imageNumber(source) {
  let hash = 2166136261;
  for (const character of String(source || '')) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  return (hash >>> 0) || 1;
}

export default function IncampusEditableImage({ src, alt = '', ...props }) {
  const id = `visual.page.incampus.image.${imageNumber(src)}`;
  const saved = useWebsiteValue(id, { src, alt });
  const editor = useWebsiteEditor();
  if (saved?.deleted) {
    if (editor && !editor.previewOnly) return <button type="button" className="incampus-image-removed" data-website-editor-control="true" onClick={() => editor.update(id, { src, alt })}>Image deleted · Restore</button>;
    return null;
  }
  return <SiteEditable id={id} type="image" value={{ src, alt }}><img src={src} alt={alt} {...props} /></SiteEditable>;
}
