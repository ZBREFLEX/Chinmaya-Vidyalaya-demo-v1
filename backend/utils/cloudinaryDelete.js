import cloudinary from '../config/cloudinary.js';
import { isOwnedPublicId } from './cloudinaryUpload.js';

/**
 * Delete a single Cloudinary image by publicId.
 * - Validates that the publicId belongs to our school's folders.
 * - Never throws: logs failures and returns a result object so callers can decide.
 */
export async function deleteCloudinaryImage(publicId) {
  if (!publicId) return { skipped: true, reason: 'no_public_id' };

  // Guard: only delete assets we own
  if (!isOwnedPublicId(publicId)) {
    console.error(`[Cloudinary] Refused to delete unowned publicId: ${publicId}`);
    return { skipped: true, reason: 'unowned_public_id' };
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
    if (result.result === 'ok' || result.result === 'not found') {
      return { deleted: true, result: result.result };
    }
    console.error(`[Cloudinary] Unexpected delete result for ${publicId}:`, result);
    return { deleted: false, result: result.result };
  } catch (err) {
    console.error(`[Cloudinary] Error deleting ${publicId}:`, err.message);
    return { deleted: false, error: err.message };
  }
}

/**
 * Delete all Cloudinary images in an array of image objects.
 * Skips images with storageType !== 'cloudinary' (static Git assets are never deleted).
 */
export async function deleteCloudinaryImages(images = []) {
  const cloudinaryImages = images.filter(img => img.storageType === 'cloudinary' && img.publicId);
  return Promise.all(cloudinaryImages.map(img => deleteCloudinaryImage(img.publicId)));
}
