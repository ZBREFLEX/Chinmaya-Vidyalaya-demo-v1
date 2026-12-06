import asyncHandler from '../utils/asyncHandler.js';
import { uploadImageToCloudinary } from '../utils/cloudinaryUpload.js';
import { ALLOWED_MODULES } from '../config/cloudinary.js';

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
