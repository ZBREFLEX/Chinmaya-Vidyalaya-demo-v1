import cloudinary, { CLOUDINARY_FOLDERS, CHINMAYA_FOLDER_PREFIX } from '../config/cloudinary.js';
import { v4 as uuidv4 } from 'uuid';

// Supported image magic bytes (file signatures) for client-agnostic validation.
const MAGIC = [
  { bytes: [0xff, 0xd8, 0xff],           mime: 'image/jpeg' }, // JPEG
  { bytes: [0x89, 0x50, 0x4e, 0x47],    mime: 'image/png'  }, // PNG
  { bytes: [0x52, 0x49, 0x46, 0x46],    mime: 'image/webp' }, // WEBP (RIFF header)
];

function detectMagic(buffer) {
  for (const sig of MAGIC) {
    if (sig.bytes.every((b, i) => buffer[i] === b)) return sig.mime;
  }
  return null;
}

/**
 * Upload an image buffer to Cloudinary.
 * @param {Buffer} buffer  – raw image bytes from multer
 * @param {string} module  – one of the ALLOWED_MODULES keys
 * @returns {object}       – { url, publicId, format, width, height }
 */
export async function uploadImageToCloudinary(buffer, module) {
  // Secondary file-signature check (don't trust the filename/Content-Type alone)
  const detectedMime = detectMagic(buffer);
  if (!detectedMime) {
    throw Object.assign(new Error('File signature not recognised. Upload a JPG, PNG or WEBP image.'), { status: 400 });
  }

  const folder = CLOUDINARY_FOLDERS[module];
  if (!folder) {
    throw Object.assign(new Error(`Unknown module: ${module}`), { status: 400 });
  }

  const publicId = `${folder}/${uuidv4()}`;

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        public_id: publicId,
        folder,          // Cloudinary also sets folder from public_id; this is explicit
        overwrite: false,
        // Auto format and quality optimisation
        transformation: [
          { quality: 'auto', fetch_format: 'auto' },
        ],
        resource_type: 'image',
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    format: result.format,
    width: result.width,
    height: result.height,
  };
}

export async function uploadVideoToCloudinary(buffer, module) {
  const isMp4 = buffer.length > 12 && buffer.toString('ascii', 4, 8) === 'ftyp';
  const isWebm = buffer.length > 4 && buffer.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
  if (!isMp4 && !isWebm) throw Object.assign(new Error('File signature not recognised. Upload an MP4 or WEBM video.'), { status: 400 });
  const folder = CLOUDINARY_FOLDERS[module];
  if (!folder) throw Object.assign(new Error(`Unknown module: ${module}`), { status: 400 });
  const publicId = `${folder}/${uuidv4()}`;
  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ public_id: publicId, folder, overwrite: false, resource_type: 'video' }, (error, uploaded) => {
      if (error) return reject(error);
      resolve(uploaded);
    });
    stream.end(buffer);
  });
  return { url: result.secure_url, publicId: result.public_id, format: result.format, width: result.width, height: result.height, resourceType: 'video' };
}

export async function uploadPdfToCloudinary(buffer, originalName = 'document.pdf', module = 'cbse-documents') {
  if (buffer.length < 5 || buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
    throw Object.assign(new Error('The selected file is not a valid PDF.'), { status: 400 });
  }
  const folder = CLOUDINARY_FOLDERS[module];
  if (!['cbse-documents', 'admissions-documents'].includes(module) || !folder) throw Object.assign(new Error('Unknown PDF upload folder.'), { status: 400 });
  const baseName = originalName.replace(/\.pdf$/i, '').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'document';
  // Cloudinary prepends `folder` to raw public IDs. Keep only the filename here
  // so the delivery URL contains the CBSE folder exactly once.
  const publicId = `${uuidv4()}-${baseName}.pdf`;
  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ public_id: publicId, folder, overwrite: false, resource_type: 'raw' }, (error, uploaded) => {
      if (error) return reject(error);
      resolve(uploaded);
    });
    stream.end(buffer);
  });
  return { url: result.secure_url, publicId: result.public_id, fileName: originalName, bytes: result.bytes };
}

/**
 * Verify that a publicId belongs to our school Cloudinary folders before allowing deletion.
 */
export function isOwnedPublicId(publicId) {
  return typeof publicId === 'string' && publicId.startsWith(CHINMAYA_FOLDER_PREFIX);
}
