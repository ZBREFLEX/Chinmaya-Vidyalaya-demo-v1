import cloudinary, { CLOUDINARY_FOLDERS } from '../config/cloudinary.js';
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

export async function deleteCbsePdfFromCloudinary(publicId) {
  const folder = `${CLOUDINARY_FOLDERS['cbse-documents']}/`;
  if (typeof publicId !== 'string' || !publicId.startsWith(folder) || !publicId.toLowerCase().endsWith('.pdf') || !isOwnedPublicId(publicId)) {
    throw new Error('Refused to delete a PDF outside the CBSE Cloudinary folder.');
  }
  const result = await cloudinary.uploader.destroy(publicId, { resource_type: 'raw', invalidate: true });
  if (result.result !== 'ok' && result.result !== 'not found') throw new Error(`Cloudinary did not delete ${publicId}: ${result.result || 'unknown result'}`);
  return { publicId, deleted: result.result === 'ok', result: result.result };
}

export async function deleteAdmissionsPdfFromCloudinary(publicId) {
  const folder = `${CLOUDINARY_FOLDERS['admissions-documents']}/`;
  if (typeof publicId !== 'string' || !publicId.startsWith(folder) || !publicId.toLowerCase().endsWith('.pdf') || !isOwnedPublicId(publicId)) throw new Error('Refused to delete a PDF outside the Admissions Cloudinary folder.');
  const result = await cloudinary.uploader.destroy(publicId, { resource_type: 'raw', invalidate: true });
  if (result.result !== 'ok' && result.result !== 'not found') throw new Error(`Cloudinary did not delete ${publicId}: ${result.result || 'unknown result'}`);
  return { publicId, deleted: result.result === 'ok', result: result.result };
}

function getWebsiteAssetFromUrl(value) {
  let url;
  try { url = new URL(value); } catch { return null; }
  const segments = url.pathname.split('/').filter(Boolean).map(segment => decodeURIComponent(segment));
  if (url.hostname !== 'res.cloudinary.com' || segments[0] !== process.env.CLOUDINARY_CLOUD_NAME) return null;
  const resourceType = segments[1];
  if (!['image', 'video'].includes(resourceType) || segments[2] !== 'upload') return null;
  const versionIndex = segments.findIndex((segment, index) => index >= 3 && /^v\d+$/.test(segment));
  if (versionIndex < 0) return null;
  const assetPath = segments.slice(versionIndex + 1);
  if (!assetPath.length) return null;
  const last = assetPath.pop().replace(/\.[^.]+$/, '');
  const publicId = [...assetPath, last].join('/');
  const websiteFolder = `${CLOUDINARY_FOLDERS.website}/`;
  if (!publicId.startsWith(websiteFolder) || !isOwnedPublicId(publicId)) return null;
  return { publicId, resourceType };
}

export function websiteMediaPublicIdFromUrl(url) {
  return getWebsiteAssetFromUrl(url)?.publicId || null;
}

/** Delete only uploaded media from this site's website folder, identified by its Cloudinary delivery URL. */
export async function deleteWebsiteMediaByUrls(urls = []) {
  const assets = [...new Set(urls)].map(url => ({ url, asset: getWebsiteAssetFromUrl(url) }));
  return Promise.all(assets.map(async ({ url, asset }) => {
    if (!asset) return { url, deleted: false, skipped: true, reason: 'not_an_owned_website_asset' };
    try {
      const result = await cloudinary.uploader.destroy(asset.publicId, { resource_type: asset.resourceType, invalidate: true });
      if (result.result !== 'ok' && result.result !== 'not found') throw new Error(`Cloudinary did not delete ${asset.publicId}: ${result.result || 'unknown result'}`);
      return { url, publicId: asset.publicId, deleted: result.result === 'ok', result: result.result };
    } catch (error) {
      console.error(`[Cloudinary] Website media deletion failed for ${asset.publicId}:`, error.message);
      return { url, publicId: asset.publicId, deleted: false, failed: true, error: error.message };
    }
  }));
}
