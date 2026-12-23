import multer from 'multer';

// Store files in memory — buffers are streamed directly to Cloudinary.
// No temporary files are written to disk.
const storage = multer.memoryStorage();

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

// Validate MIME type reported by multer (derived from Content-Type header).
// A secondary magic-bytes check is done in cloudinaryUpload.js.
function fileFilter(_req, file, cb) {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file type: ${file.mimetype}. Accepted: JPG, JPEG, PNG, WEBP.`), false);
  }
}

export const uploadSingle = multer({
  storage,
  limits: { fileSize: MAX_SIZE_BYTES },
  fileFilter,
}).single('image');

const MEDIA_MIME_TYPES = [...ALLOWED_MIME_TYPES, 'video/mp4', 'video/webm'];
export const uploadSingleMedia = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (MEDIA_MIME_TYPES.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Choose a JPG, PNG, WEBP, MP4 or WEBM file.'), false);
  },
}).single('media');

export const uploadSinglePdf = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Choose a PDF file to upload.'), false);
  },
}).single('pdf');

// Error-handling wrapper so multer errors become structured API responses.
export function handleUploadErrors(err, _req, res, next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      const isMediaUpload = _req.path?.includes('/uploads/media');
      const isPdfUpload = _req.path?.includes('/uploads/cbse-pdfs') || _req.path?.includes('/uploads/admission-pdfs');
      return res.status(400).json({ success: false, message: isMediaUpload ? 'Media file exceeds the 100 MB size limit.' : isPdfUpload ? 'PDF exceeds the 25 MB size limit.' : 'Image exceeds the 5 MB size limit.' });
    }
    return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
  }
  if (err && err.message) {
    return res.status(400).json({ success: false, message: err.message });
  }
  next(err);
}
