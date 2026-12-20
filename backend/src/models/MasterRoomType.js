import mongoose from 'mongoose';

const masterRoomTypeSchema = new mongoose.Schema(
  {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true, index: true },
    name: { type: String, required: true, trim: true },
    defaultCapacity: { type: Number, required: true, min: 1 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

masterRoomTypeSchema.index({ adminId: 1, name: 1 }, { unique: true });

export const MasterRoomType = mongoose.model('MasterRoomType', masterRoomTypeSchema);
