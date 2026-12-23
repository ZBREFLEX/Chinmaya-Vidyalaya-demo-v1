/**
 * ImageUploader.jsx
 * Shared image upload control for all image-enabled admin modules.
 *
 * Props:
 *   images       – array of current image objects (mixed static + cloudinary)
 *   onChange     – callback(newImages: array) when images change
 *   module       – cloudinary module key: 'achievements'|'results'|'campus-stories'|'events'
 *   maxImages    – max number of images (default 20)
 */
import { useRef, useState } from 'react';
import { adminApi } from '../services/adminApi';

const ACCEPTED = '.jpg,.jpeg,.png,.webp';
const MAX_MB = 5;

function ImagePreview({ image, index, onRemove, onAltChange }) {
  const isStatic = image.storageType === 'static';
  return (
    <div className="adm-img-item">
      <img
        src={image.url}
        alt={image.altText || `Image ${index + 1}`}
        className="adm-img-thumb"
        loading="lazy"
      />
      <div className="adm-img-meta">
        <span className={`adm-img-badge adm-img-badge--${isStatic ? 'static' : 'cloud'}`}>
          {isStatic ? 'Static (Git)' : 'Cloudinary'}
        </span>
        <input
          type="text"
          className="adm-input adm-img-alt"
          placeholder="Alt text (accessibility)"
          value={image.altText || ''}
          onChange={(e) => onAltChange(index, e.target.value)}
          aria-label={`Alt text for image ${index + 1}`}
        />
        {!isStatic && (
          <button
            type="button"
            className="adm-btn adm-btn--danger-sm"
            onClick={() => onRemove(index)}
            aria-label={`Remove image ${index + 1}`}
          >
            Remove
          </button>
        )}
        {isStatic && (
          <span className="adm-img-static-note">Static — preserved from Git</span>
        )}
      </div>
    </div>
  );
}

export default function ImageUploader({ images = [], onChange, module, maxImages = 20 }) {
  const fileInput = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleFiles = async (files) => {
    setError('');
    setSuccessMsg('');
    if (!files || !files.length) return;
    const remaining = maxImages - images.length;
    if (remaining <= 0) {
      setError(`Maximum of ${maxImages} images reached.`);
      return;
    }
    const toUpload = Array.from(files).slice(0, remaining);
    for (const file of toUpload) {
      if (file.size > MAX_MB * 1024 * 1024) {
        setError(`${file.name} exceeds the ${MAX_MB} MB size limit.`);
        return;
      }
      const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowed.includes(file.type)) {
        setError(`${file.name}: unsupported file type. Use JPG, PNG or WEBP.`);
        return;
      }
    }
    setUploading(true);
    try {
      const uploaded = [];
      for (const file of toUpload) {
        const result = await adminApi.uploadImage(file, module);
        uploaded.push({
          storageType: 'cloudinary',
          url: result.image.url,
          publicId: result.image.publicId,
          altText: '',
          width: result.image.width,
          height: result.image.height,
          format: result.image.format,
        });
      }
      onChange([...images, ...uploaded]);
      setSuccessMsg(`${uploaded.length} image${uploaded.length > 1 ? 's' : ''} uploaded successfully.`);
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  const handleRemove = (index) => {
    const img = images[index];
    if (img.storageType === 'static') return; // never remove static
    onChange(images.filter((_, i) => i !== index));
  };

  const handleAltChange = (index, value) => {
    const updated = images.map((img, i) => i === index ? { ...img, altText: value } : img);
    onChange(updated);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="adm-imguploader">
      {images.length > 0 && (
        <div className="adm-img-list">
          {images.map((img, i) => (
            <ImagePreview
              key={img.publicId || img.url || i}
              image={img}
              index={i}
              onRemove={handleRemove}
              onAltChange={handleAltChange}
            />
          ))}
        </div>
      )}

      {images.length < maxImages && (
        <div
          className={`adm-upload-zone${uploading ? ' adm-upload-zone--uploading' : ''}`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => !uploading && fileInput.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.current?.click(); } }}
          aria-label="Upload images"
        >
          {uploading ? (
            <span className="adm-upload-zone__label">⏳ Uploading…</span>
          ) : (
            <>
              <span className="adm-upload-zone__icon" aria-hidden="true">📁</span>
              <span className="adm-upload-zone__label">Click or drag images here</span>
              <span className="adm-upload-zone__hint">JPG and PNG convert to WebP automatically · max {MAX_MB} MB each</span>
            </>
          )}
        </div>
      )}

      <input
        ref={fileInput}
        type="file"
        accept={ACCEPTED}
        multiple
        className="adm-visually-hidden"
        onChange={(e) => handleFiles(e.target.files)}
        aria-hidden="true"
        tabIndex={-1}
      />

      {error && <p className="adm-form-error" role="alert">{error}</p>}
      {successMsg && <p className="adm-form-success" role="status">{successMsg}</p>}
    </div>
  );
}
