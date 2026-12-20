import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    mobileNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/^[0-9]{10,15}$/, 'Valid mobile number required']
    },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    address: { type: String, trim: true, default: '' },
    isBlocked: { type: Boolean, default: false },
    blockReason: { type: String, trim: true, default: '' },
    currentPlanId: { type: mongoose.Schema.Types.ObjectId, ref: 'SubscriptionPlan', required: true },
    subscriptionStartDate: { type: Date, required: true },
    subscriptionEndDate: { type: Date, required: true },
    subscriptionStatus: { type: String, enum: ['ACTIVE', 'EXPIRED'], default: 'ACTIVE' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'SuperAdmin', required: true }
  },
  { timestamps: true }
);

adminSchema.index({ subscriptionEndDate: 1, subscriptionStatus: 1 });

export const Admin = mongoose.model('Admin', adminSchema);
