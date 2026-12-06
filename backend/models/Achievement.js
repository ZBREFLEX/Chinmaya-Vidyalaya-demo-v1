import mongoose from 'mongoose';

const imageObjectSchema = new mongoose.Schema(
  {
    storageType: {
      type: String,
      enum: ['static', 'cloudinary'],
      required: true,
      default: 'cloudinary',
    },
    url: { type: String, required: true, trim: true },
    publicId: { type: String, default: null, trim: true },
    altText: { type: String, trim: true, default: '' },
    width: { type: Number },
    height: { type: Number },
    format: { type: String },
  },
  { _id: true }
);

const achievementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Achievement title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      trim: true,
      default: '',
    },
    achievementDate: {
      type: Date,
      default: null,
    },
    dateText: {
      type: String,
      trim: true,
      default: '',
    },
    images: {
      type: [imageObjectSchema],
      default: [],
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    // Legacy static-content identifier (for records migrated from achievements.json)
    legacyId: {
      type: String,
      default: null,
      index: true,
    },
    excerpt: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

achievementSchema.index({ isPublished: 1, displayOrder: 1 });
achievementSchema.index({ category: 1, isPublished: 1 });

const Achievement = mongoose.model('Achievement', achievementSchema);
export default Achievement;
