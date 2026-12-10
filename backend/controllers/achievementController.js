import { updateWithImages } from '../utils/updateWithImages.js';
import asyncHandler from '../utils/asyncHandler.js';
import Achievement from '../models/Achievement.js';
import { deleteCloudinaryImages, deleteCloudinaryImage } from '../utils/cloudinaryDelete.js';
import mongoose from 'mongoose';

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// ─── ADMIN ───────────────────────────────────────────────────────────────────

/** GET /api/admin/achievements */
export const getAdminAchievements = asyncHandler(async (req, res) => {
  const { q, category, isPublished, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (q) { const re = new RegExp(q.trim(), 'i'); filter.$or = [{ title: re }, { description: re }, { category: re }]; }
  if (category) filter.category = new RegExp(category.trim(), 'i');
  if (isPublished !== undefined) filter.isPublished = isPublished === 'true';
  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    Achievement.find(filter).sort({ displayOrder: 1, createdAt: -1 }).skip(skip).limit(Number(limit)),
    Achievement.countDocuments(filter),
  ]);
  res.json({ success: true, data: items, total, page: Number(page), limit: Number(limit) });
});

/** GET /api/admin/achievements/:id */
export const getAdminAchievementById = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
  const item = await Achievement.findById(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Achievement not found' });
  res.json({ success: true, data: item });
});

/** POST /api/admin/achievements */
export const createAchievement = asyncHandler(async (req, res) => {
  const { title, description, category, achievementDate, dateText, images, displayOrder, isPublished, excerpt } = req.body;
  const item = await Achievement.create({ title, description, category, achievementDate, dateText, images: images || [], displayOrder, isPublished, excerpt });
  res.status(201).json({ success: true, data: item });
});

/** PUT /api/admin/achievements/:id */
export const updateAchievement = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
  const existing = await Achievement.findById(req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Achievement not found' });
  const updated = await updateWithImages(Achievement, existing, req.body, ['title', 'description', 'category', 'achievementDate', 'dateText', 'displayOrder', 'isPublished', 'excerpt']);
  res.json({ success: true, data: updated });
});

/** DELETE /api/admin/achievements/:id */
export const deleteAchievement = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
  const item = await Achievement.findById(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Achievement not found' });
  await deleteCloudinaryImages(item.images);
  await item.deleteOne();
  res.json({ success: true, message: 'Achievement deleted' });
});

// ─── PUBLIC ───────────────────────────────────────────────────────────────────

/** GET /api/public/achievements */
export const getPublicAchievements = asyncHandler(async (req, res) => {
  const { category, q, page = 1, limit = 20 } = req.query;
  const filter = { isPublished: true };
  if (category) filter.category = new RegExp(category.trim(), 'i');
  if (q) { const re = new RegExp(q.trim(), 'i'); filter.$or = [{ title: re }, { description: re }]; }
  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    Achievement.find(filter).sort({ displayOrder: 1, createdAt: -1 }).skip(skip).limit(Number(limit)).select('-__v'),
    Achievement.countDocuments(filter),
  ]);
  res.json({ success: true, data: items, total, page: Number(page), limit: Number(limit) });
});
