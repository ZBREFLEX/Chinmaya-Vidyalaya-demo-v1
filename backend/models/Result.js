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

const resultSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Result title is required'],
      trim: true,
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    resultType: {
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
  },
  {
    timestamps: true,
  }
);

resultSchema.index({ isPublished: 1, displayOrder: 1 });
resultSchema.index({ academicYear: 1, isPublished: 1 });

const Result = mongoose.model('Result', resultSchema);
export default Result;
