import { deleteCloudinaryImages } from './cloudinaryDelete.js';

/**
 * Apply a partial update to a record that owns an `images` array.
 * - Only fields actually present in the request body are written (undefined is ignored).
 * - Images are only replaced when the client sends an `images` array; otherwise they are untouched.
 * - Cloudinary images dropped from the array are deleted AFTER the database update succeeds.
 * - Static (Git) images are never deleted.
 */
export async function updateWithImages(Model, existing, body, fields) {
  const set = {};
  for (const key of fields) if (body[key] !== undefined) set[key] = body[key];
  if (Array.isArray(body.images)) set.images = body.images;

  const updated = await Model.findByIdAndUpdate(existing._id, { $set: set }, { new: true, runValidators: true });

  if (Array.isArray(body.images)) {
    const kept = new Set(body.images.map((i) => i.publicId).filter(Boolean));
    const orphaned = existing.images.filter((i) => i.storageType === 'cloudinary' && i.publicId && !kept.has(i.publicId));
    if (orphaned.length) await deleteCloudinaryImages(orphaned);
  }
  return updated;
}

