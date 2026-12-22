import mongoose from 'mongoose';

const imageObjectSchema = new mongoose.Schema(
  {
    storageType: { type: String, enum: ['static', 'cloudinary'], required: true, default: 'cloudinary' },
    url: { type: String, required: true, trim: true },
    publicId: { type: String, default: null, trim: true },
    altText: { type: String, trim: true, default: '' },
    width: { type: Number },
    height: { type: Number },
    format: { type: String },
    thumbnail: { type: String, default: null },
    thumbnailWidth: { type: Number },
    preview: { type: String, default: null },
    previewWidth: { type: Number },
  },
  { _id: true }
);

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    eventDate: {
      type: Date,
      default: null,
    },
    dateText: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      trim: true,
      default: '',
    },
    images: {
      type: [imageObjectSchema],
      default: [],
    },
    pendingImageDeletes: { type: [String], default: [], select: false },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    legacyId: {
      type: String,
      default: null,
      index: true,
    },
    // Legacy stable identifier from campus-life JSON ("slug")
    legacySlug: {
      type: String,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ isPublished: 1, displayOrder: 1 });
eventSchema.index({ category: 1, isPublished: 1 });

const Event = mongoose.model('Event', eventSchema);
export default Event;
