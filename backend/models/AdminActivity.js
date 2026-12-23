import mongoose from 'mongoose';

const adminActivitySchema = new mongoose.Schema({
  section: { type: String, required: true, trim: true, maxlength: 80 },
  action: { type: String, required: true, trim: true, maxlength: 180 },
  item: { type: String, default: '', trim: true, maxlength: 200 },
  admin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  adminName: { type: String, default: 'Admin', trim: true, maxlength: 120 },
}, { timestamps: true });

adminActivitySchema.index({ createdAt: -1 });

export default mongoose.model('AdminActivity', adminActivitySchema);
