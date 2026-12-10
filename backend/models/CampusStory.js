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
  },
  { _id: true }
);

const campusStorySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Campus story title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    content: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      trim: true,
      default: '',
    },
    storyDate: {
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
    gallery: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

campusStorySchema.index({ isPublished: 1, displayOrder: 1 });
campusStorySchema.index({ category: 1, isPublished: 1 });

const CampusStory = mongoose.model('CampusStory', campusStorySchema);
export default CampusStory;
