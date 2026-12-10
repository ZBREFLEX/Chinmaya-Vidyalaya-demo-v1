import { updateWithImages } from '../utils/updateWithImages.js';
import asyncHandler from '../utils/asyncHandler.js';
import CampusStory from '../models/CampusStory.js';
import { deleteCloudinaryImages } from '../utils/cloudinaryDelete.js';
import mongoose from 'mongoose';

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

/** GET /api/admin/campus-stories */
export const getAdminCampusStories = asyncHandler(async (req, res) => {
  const { q, category, isPublished, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (q) { const re = new RegExp(q.trim(), 'i'); filter.$or = [{ title: re }, { description: re }, { content: re }]; }
  if (category) filter.category = new RegExp(category.trim(), 'i');
  if (isPublished !== undefined) filter.isPublished = isPublished === 'true';
  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    CampusStory.find(filter).sort({ displayOrder: 1, createdAt: -1 }).skip(skip).limit(Number(limit)),
    CampusStory.countDocuments(filter),
  ]);
  res.json({ success: true, data: items, total, page: Number(page), limit: Number(limit) });
});

/** GET /api/admin/campus-stories/:id */
export const getAdminCampusStoryById = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
  const item = await CampusStory.findById(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Campus story not found' });
  res.json({ success: true, data: item });
});

/** POST /api/admin/campus-stories */
export const createCampusStory = asyncHandler(async (req, res) => {
  const { title, description, content, category, storyDate, dateText, images, displayOrder, isPublished, excerpt, gallery } = req.body;
  const item = await CampusStory.create({ title, description, content, category, storyDate, dateText, images: images || [], displayOrder, isPublished, excerpt, gallery });
  res.status(201).json({ success: true, data: item });
});

/** PUT /api/admin/campus-stories/:id */
export const updateCampusStory = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
  const existing = await CampusStory.findById(req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Campus story not found' });
  const updated = await updateWithImages(CampusStory, existing, req.body, ['title', 'description', 'content', 'category', 'storyDate', 'dateText', 'displayOrder', 'isPublished', 'excerpt', 'gallery']);
  res.json({ success: true, data: updated });
});

/** DELETE /api/admin/campus-stories/:id */
export const deleteCampusStory = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
  const item = await CampusStory.findById(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Campus story not found' });
  await deleteCloudinaryImages(item.images);
  await item.deleteOne();
  res.json({ success: true, message: 'Campus story deleted' });
});

/** GET /api/public/campus-stories */
export const getPublicCampusStories = asyncHandler(async (req, res) => {
  const { category, q, page = 1, limit = 20 } = req.query;
  const filter = { isPublished: true };
  if (category) filter.category = new RegExp(category.trim(), 'i');
  if (q) { const re = new RegExp(q.trim(), 'i'); filter.$or = [{ title: re }, { description: re }]; }
  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    CampusStory.find(filter).sort({ displayOrder: 1, createdAt: -1 }).skip(skip).limit(Number(limit)).select('-__v'),
    CampusStory.countDocuments(filter),
  ]);
  res.json({ success: true, data: items, total, page: Number(page), limit: Number(limit) });
});
