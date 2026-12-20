import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    pgId: { type: mongoose.Schema.Types.ObjectId, ref: 'PGProperty', required: true, index: true },
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true, index: true },
    roomNumber: { type: String, required: true, trim: true },
    roomTypeId: { type: mongoose.Schema.Types.ObjectId, ref: 'MasterRoomType', required: true },
    facilityIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'MasterFacility' }],
    capacity: { type: Number, required: true, min: 1 },
    occupiedBeds: { type: Number, default: 0, min: 0 },
    baseRent: { type: Number, required: true, min: 0 },
    foodAddonRent: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

roomSchema.index({ pgId: 1, roomNumber: 1 }, { unique: true });

export const Room = mongoose.model('Room', roomSchema);
