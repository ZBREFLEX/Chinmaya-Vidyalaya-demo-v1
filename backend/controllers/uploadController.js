import asyncHandler from '../utils/asyncHandler.js';
import { uploadImageToCloudinary } from '../utils/cloudinaryUpload.js';
import { uploadVideoToCloudinary } from '../utils/cloudinaryUpload.js';
import { uploadPdfToCloudinary } from '../utils/cloudinaryUpload.js';
import { ALLOWED_MODULES } from '../config/cloudinary.js';
import { deleteWebsiteMediaByUrls } from '../utils/cloudinaryDelete.js';
import WebsiteContent from '../models/WebsiteContent.js';

/**
 * POST /api/admin/uploads/images
 * Requires protect + authorize middleware to be applied at the route level.
 * Requires uploadSingle middleware to run before this handler.
 * Body: multipart/form-data with field "image" and query ?module=achievements|results|campus-stories|events
 */
export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No image file provided. Use field name "image".' });
  }

  const module = req.query.module || req.body.module;
  if (!module || !ALLOWED_MODULES.includes(module)) {
    return res.status(400).json({
      success: false,
      message: `Invalid module. Allowed values: ${ALLOWED_MODULES.join(', ')}.`,
    });
  }

  const result = await uploadImageToCloudinary(req.file.buffer, module);

  res.status(201).json({
    success: true,
    message: 'Image uploaded successfully',
    image: result,
  });
});

export const uploadWebsiteMedia = asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'Choose an image or video file to upload.' });
  const isVideo = req.file.mimetype.startsWith('video/');
  if (!isVideo && req.file.size > 5 * 1024 * 1024) return res.status(400).json({ success: false, message: 'Images must be 5 MB or smaller.' });
  const result = isVideo
    ? await uploadVideoToCloudinary(req.file.buffer, 'website')
    : await uploadImageToCloudinary(req.file.buffer, 'website');
  if (req.body?.purpose === 'campus-gallery') {
    const website = await WebsiteContent.findOneAndUpdate(
      { key: 'main' },
      { $addToSet: { websiteMediaPendingDeletes: result.url } },
      { upsert: true, setDefaultsOnInsert: true },
    );
    if (!website) throw new Error('Could not register uploaded Campus Life media for cleanup tracking.');
  }
  res.status(201).json({ success: true, message: 'Media uploaded successfully.', media: { ...result, type: isVideo ? 'video' : 'image' } });
});

export const uploadCbsePdf = asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'Choose a PDF file to upload.' });
  const pdf = await uploadPdfToCloudinary(req.file.buffer, req.file.originalname);
  res.status(201).json({ success: true, message: 'CBSE PDF uploaded successfully.', pdf });
});

export const uploadAdmissionPdf = asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'Choose an admission PDF to upload.' });
  const pdf = await uploadPdfToCloudinary(req.file.buffer, req.file.originalname, 'admissions-documents');
  const website = await WebsiteContent.findOneAndUpdate(
    { key: 'main' },
    { $addToSet: { admissionPdfPendingDeletes: pdf.publicId } },
    { upsert: true, setDefaultsOnInsert: true },
  );
  if (!website) throw new Error('Could not register the uploaded admission PDF for cleanup tracking.');
  res.status(201).json({ success: true, message: 'Admission PDF uploaded successfully.', pdf });
});

export const deleteWebsiteMedia = asyncHandler(async (req, res) => {
  const urls = req.body?.urls;
  if (!Array.isArray(urls) || urls.length > 30 || urls.some(url => typeof url !== 'string' || url.length > 2000)) {
    return res.status(400).json({ success: false, message: 'Provide up to 30 media URLs to delete.' });
  }
  const results = await deleteWebsiteMediaByUrls(urls);
  const failures = results.filter(result => result.failed);
  res.status(failures.length ? 207 : 200).json({ success: !failures.length, message: failures.length ? 'Some media could not be deleted and should be retried.' : 'Website media deletion completed.', results });
});
