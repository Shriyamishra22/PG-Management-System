import mongoose from 'mongoose';

const tenantSchema = new mongoose.Schema(
  {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true, index: true },
    pgId: { type: mongoose.Schema.Types.ObjectId, ref: 'PGProperty', required: true, index: true },
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', default: null },
    fullName: { type: String, required: true, trim: true },
    mobileNumber: {
      type: String,
      required: true,
      trim: true,
      match: [/^[0-9]{10,15}$/, 'Valid student mobile number required']
    },
    fatherName: { type: String, required: true, trim: true },
    fatherMobileNumber: {
      type: String,
      required: true,
      trim: true,
      match: [/^[0-9]{10,15}$/, 'Valid father mobile number required']
    },
    address: { type: String, trim: true, default: '' },
    aadhaarFrontFile: { type: String, default: '' },
    aadhaarBackFile: { type: String, default: '' },
    packageType: { type: String, enum: ['ROOM_ONLY', 'ROOM_WITH_FOOD', null], default: null },
    monthlyRent: { type: Number, default: 0, min: 0 },
    billingStartDate: { type: Date, default: null },
    billingDayOfMonth: { type: Number, min: 1, max: 31, default: null },
    status: {
      type: String,
      enum: ['PENDING', 'ACTIVE', 'REJECTED', 'VACATED'],
      default: 'PENDING'
    },
    vacatedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

tenantSchema.index({ adminId: 1, pgId: 1, status: 1 });
tenantSchema.index({ roomId: 1, status: 1 });

export const Tenant = mongoose.model('Tenant', tenantSchema);
