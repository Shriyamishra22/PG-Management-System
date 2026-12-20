import mongoose from 'mongoose';

const masterFacilitySchema = new mongoose.Schema(
  {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true, index: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, trim: true, lowercase: true },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

masterFacilitySchema.index({ adminId: 1, name: 1 }, { unique: true });

export const MasterFacility = mongoose.model('MasterFacility', masterFacilitySchema);
