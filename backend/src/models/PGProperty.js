import mongoose from 'mongoose';

const pgPropertySchema = new mongoose.Schema(
  {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, 'Slug must contain lowercase letters, numbers, and hyphens only']
    },
    address: { type: String, required: true, trim: true },
    city: { type: String, trim: true, default: '' },
    contactPhone: { type: String, trim: true, default: '' },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

pgPropertySchema.index({ adminId: 1, isActive: 1 });

export const PGProperty = mongoose.model('PGProperty', pgPropertySchema);
