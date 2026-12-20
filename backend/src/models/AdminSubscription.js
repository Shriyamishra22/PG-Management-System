import mongoose from 'mongoose';

const adminSubscriptionSchema = new mongoose.Schema(
  {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true, index: true },
    planId: { type: mongoose.Schema.Types.ObjectId, ref: 'SubscriptionPlan', required: true },
    planSnapshot: {
      name: { type: String, required: true },
      planType: { type: String, required: true },
      durationInDays: { type: Number, required: true },
      price: { type: Number, required: true }
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    amountPaid: { type: Number, required: true, min: 0 },
    paymentReference: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['ACTIVE', 'EXPIRED', 'SUPERSEDED'], default: 'ACTIVE' },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'SuperAdmin' }
  },
  { timestamps: true }
);

export const AdminSubscription = mongoose.model('AdminSubscription', adminSubscriptionSchema);
