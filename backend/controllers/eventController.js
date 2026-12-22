import asyncHandler from '../utils/asyncHandler.js';
import Event from '../models/Event.js';
import { deleteCloudinaryImage } from '../utils/cloudinaryDelete.js';
import mongoose from 'mongoose';

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

/** GET /api/admin/events */
export const getAdminEvents = asyncHandler(async (req, res) => {
  const { q, category, isPublished, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (q) { const re = new RegExp(q.trim(), 'i'); filter.$or = [{ title: re }, { description: re }]; }
  if (category) filter.category = new RegExp(category.trim(), 'i');
  if (isPublished !== undefined) filter.isPublished = isPublished === 'true';
  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    Event.find(filter).sort({ displayOrder: 1, eventDate: -1 }).skip(skip).limit(Number(limit)),
    Event.countDocuments(filter),
  ]);
  res.json({ success: true, data: items, total, page: Number(page), limit: Number(limit) });
});

/** GET /api/admin/events/:id */
export const getAdminEventById = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
  const item = await Event.findById(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Event not found' });
  res.json({ success: true, data: item });
});

/** POST /api/admin/events */
export const createEvent = asyncHandler(async (req, res) => {
  const { title, description, eventDate, dateText, category, images, displayOrder, isPublished } = req.body;
  const item = await Event.create({ title, description, eventDate, dateText, category, images: images || [], displayOrder, isPublished });
  res.status(201).json({ success: true, data: item });
});

/** PUT /api/admin/events/:id */
export const updateEvent = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
  const existing = await Event.findById(req.params.id).select('+pendingImageDeletes');
  if (!existing) return res.status(404).json({ success: false, message: 'Event not found' });
  const set = {};
  for (const key of ['title', 'description', 'eventDate', 'dateText', 'category', 'displayOrder', 'isPublished']) if (req.body[key] !== undefined) set[key] = req.body[key];
  if (Array.isArray(req.body.images)) set.images = req.body.images;
  const pending = new Set(existing.pendingImageDeletes || []);
  if (Array.isArray(req.body.images)) {
    const retainedIds = new Set(req.body.images.map(image => image.publicId).filter(Boolean));
    for (const image of existing.images) if (image.storageType === 'cloudinary' && image.publicId && !retainedIds.has(image.publicId)) pending.add(image.publicId);
  }
  const updated = await Event.findByIdAndUpdate(existing._id, { $set: { ...set, pendingImageDeletes: [...pending] } }, { new: true, runValidators: true }).select('+pendingImageDeletes');
  const stillPending = [];
  for (const publicId of pending) {
    const result = await deleteCloudinaryImage(publicId);
    if (result.deleted !== true) stillPending.push(publicId);
  }
  if (stillPending.length !== pending.size) await Event.updateOne({ _id: existing._id }, { $set: { pendingImageDeletes: stillPending } });
  const data = updated.toObject();
  delete data.pendingImageDeletes;
  res.json({ success: true, data, cloudinaryCleanupPending: stillPending.length });
});

/** DELETE /api/admin/events/:id */
export const deleteEvent = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid ID' });
  const item = await Event.findById(req.params.id).select('+pendingImageDeletes');
  if (!item) return res.status(404).json({ success: false, message: 'Event not found' });
  const pending = [...new Set([...(item.pendingImageDeletes || []), ...item.images.filter(image => image.storageType === 'cloudinary' && image.publicId).map(image => image.publicId)])];
  for (const publicId of pending) {
    const result = await deleteCloudinaryImage(publicId);
    if (result.deleted !== true) return res.status(503).json({ success: false, message: 'Some event photos could not be deleted from Cloudinary. The event was kept so cleanup can be retried.', cloudinaryCleanupPending: pending.length });
  }
  await item.deleteOne();
  res.json({ success: true, message: 'Event deleted' });
});

/** GET /api/public/events */
export const getPublicEvents = asyncHandler(async (req, res) => {
  const { category, q, page = 1, limit = 20 } = req.query;
  const filter = { isPublished: true };
  if (category) filter.category = new RegExp(category.trim(), 'i');
  if (q) { const re = new RegExp(q.trim(), 'i'); filter.$or = [{ title: re }, { description: re }]; }
  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    Event.find(filter).sort({ displayOrder: 1, eventDate: -1 }).skip(skip).limit(Number(limit)).select('-__v'),
    Event.countDocuments(filter),
  ]);
  res.json({ success: true, data: items, total, page: Number(page), limit: Number(limit) });
});
