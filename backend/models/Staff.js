import mongoose from 'mongoose';

const staffSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Staff name is required'],
      trim: true,
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true,
    },
    department: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ['TEACHING', 'NON_TEACHING'],
        message: 'Category must be TEACHING or NON_TEACHING',
      },
    },
    qualifications: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for fast lookups and duplicate detection
staffSchema.index({ name: 1, designation: 1, department: 1 }, { unique: false });
staffSchema.index({ category: 1, isActive: 1, displayOrder: 1 });

const Staff = mongoose.model('Staff', staffSchema);
export default Staff;
