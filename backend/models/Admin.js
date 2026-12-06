import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Extensible role list: add new roles here as the admin system grows.
export const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN'];

const adminSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, minlength: 2, maxlength: 100 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    // select:false keeps the hash out of every query unless explicitly requested.
    password: { type: String, required: [true, 'Password is required'], select: false },
    role: { type: String, enum: ADMIN_ROLES, default: 'SUPER_ADMIN' },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

adminSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

adminSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Never serialise the password hash or internal version key.
adminSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

adminSchema.methods.toSafeObject = function toSafeObject() {
  return { id: this._id.toString(), name: this.name, email: this.email, role: this.role, lastLogin: this.lastLogin };
};

export default mongoose.model('Admin', adminSchema);
