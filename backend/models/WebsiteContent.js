import mongoose from 'mongoose';

const websiteContentSchema = new mongoose.Schema({
  key: { type: String, default: 'main', unique: true, immutable: true },
  draft: { type: mongoose.Schema.Types.Mixed, default: {} },
  published: { type: mongoose.Schema.Types.Mixed, default: {} },
  draftUpdatedAt: { type: Date, default: null },
  draftUpdatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  publishedAt: { type: Date, default: null },
  publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  cbsePdfPendingDeletes: { type: [String], default: [] },
  websiteMediaPendingDeletes: { type: [String], default: [] },
  admissionPdfPendingDeletes: { type: [String], default: [] },
}, { timestamps: true, minimize: false });

export default mongoose.model('WebsiteContent', websiteContentSchema);
