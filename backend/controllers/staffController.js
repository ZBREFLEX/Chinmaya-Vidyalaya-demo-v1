import asyncHandler from '../utils/asyncHandler.js';
import Staff from '../models/Staff.js';
import mongoose from 'mongoose';

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// ─── ADMIN ENDPOINTS ────────────────────────────────────────────────────────

/** GET /api/admin/staff */
export const getAdminStaff = asyncHandler(async (req, res) => {
  const { q, category, department, isActive, page = 1, limit = 50 } = req.query;
  const filter = {};
  if (q) {
    const re = new RegExp(q.trim(), 'i');
    filter.$or = [{ name: re }, { designation: re }, { department: re }];
  }
  if (category && ['TEACHING', 'NON_TEACHING'].includes(category)) filter.category = category;
  if (department) filter.department = new RegExp(department.trim(), 'i');
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    Staff.find(filter).sort({ displayOrder: 1, createdAt: 1 }).skip(skip).limit(Number(limit)),
    Staff.countDocuments(filter),
  ]);
  res.json({ success: true, data: items, total, page: Number(page), limit: Number(limit) });
});

/** GET /api/admin/staff/:id */
export const getAdminStaffById = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid staff ID' });
  const item = await Staff.findById(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Staff member not found' });
  res.json({ success: true, data: item });
});

/** POST /api/admin/staff */
export const createStaff = asyncHandler(async (req, res) => {
  const { name, designation, department, category, qualifications, description, displayOrder, isActive } = req.body;
  const item = await Staff.create({ name, designation, department, category, qualifications, description, displayOrder, isActive });
  res.status(201).json({ success: true, data: item });
});

/** PUT /api/admin/staff/:id */
export const updateStaff = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid staff ID' });
  const { name, designation, department, category, qualifications, description, displayOrder, isActive } = req.body;
  const item = await Staff.findByIdAndUpdate(
    req.params.id,
    { name, designation, department, category, qualifications, description, displayOrder, isActive },
    { new: true, runValidators: true }
  );
  if (!item) return res.status(404).json({ success: false, message: 'Staff member not found' });
  res.json({ success: true, data: item });
});

/** DELETE /api/admin/staff/:id */
export const deleteStaff = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid staff ID' });
  const item = await Staff.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Staff member not found' });
  res.json({ success: true, message: 'Staff member deleted' });
});

// ─── PUBLIC ENDPOINT ─────────────────────────────────────────────────────────

/** GET /api/public/staff */
export const getPublicStaff = asyncHandler(async (req, res) => {
  const staff = await Staff.find({ isActive: true })
    .sort({ category: 1, displayOrder: 1, name: 1 })
    .select('-__v');
  res.json({ success: true, data: staff });
});
