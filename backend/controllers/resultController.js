import { updateWithImages } from '../utils/updateWithImages.js';
import asyncHandler from '../utils/asyncHandler.js';
import Result from '../models/Result.js';
import { deleteCloudinaryImages } from '../utils/cloudinaryDelete.js';
import mongoose from 'mongoose';

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

/** GET /api/admin/results */
export const getAdminResults = asyncHandler(async (req, res) => {
  const { q, academicYear, isPublished, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (q) { const re = new RegExp(q.trim(), 'i'); filter.$or = [{ title: re }, { description: re }]; }
  if (academicYear) filter.academicYear = academicYear.trim();
  if (isPublished !== undefined) filter.isPublished = isPublished === 'true';
  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    Result.find(filter).sort({ displayOrder: 1, createdAt: -1 }).skip(skip).limit(Number(limit)),
    Result.countDocuments(filter),
  ]);
  res.json({ success: true, data: items, total, page: Number(page), limit: Number(limit) });
});

/** GET /api/admin/results/:id */
export const getAdminResultById = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
  const item = await Result.findById(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Result not found' });
  res.json({ success: true, data: item });
});

/** POST /api/admin/results */
export const createResult = asyncHandler(async (req, res) => {
  const { title, academicYear, description, resultType, images, displayOrder, isPublished } = req.body;
  const item = await Result.create({ title, academicYear, description, resultType, images: images || [], displayOrder, isPublished });
  res.status(201).json({ success: true, data: item });
});

/** PUT /api/admin/results/:id */
export const updateResult = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
  const existing = await Result.findById(req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Result not found' });
  const updated = await updateWithImages(Result, existing, req.body, ['title', 'academicYear', 'description', 'resultType', 'displayOrder', 'isPublished']);
  res.json({ success: true, data: updated });
});

/** DELETE /api/admin/results/:id */
export const deleteResult = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
  const item = await Result.findById(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Result not found' });
  await deleteCloudinaryImages(item.images);
  await item.deleteOne();
  res.json({ success: true, message: 'Result deleted' });
});

/** GET /api/public/results */
export const getPublicResults = asyncHandler(async (req, res) => {
  const { academicYear, q, page = 1, limit = 20 } = req.query;
  const filter = { isPublished: true };
  if (academicYear) filter.academicYear = academicYear.trim();
  if (q) { const re = new RegExp(q.trim(), 'i'); filter.$or = [{ title: re }, { description: re }]; }
  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    Result.find(filter).sort({ displayOrder: 1, createdAt: -1 }).skip(skip).limit(Number(limit)).select('-__v'),
    Result.countDocuments(filter),
  ]);
  res.json({ success: true, data: items, total, page: Number(page), limit: Number(limit) });
});
