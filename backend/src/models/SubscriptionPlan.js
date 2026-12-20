import mongoose from 'mongoose';

export const PLAN_TYPES = ['FREE_TRIAL', 'WEEKLY', 'MONTHLY', 'YEARLY', 'DAY_WISE', 'CUSTOM'];

const subscriptionPlanSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    planType: { type: String, enum: PLAN_TYPES, required: true },
    durationInDays: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    maxPGs: { type: Number, default: null },
    maxRooms: { type: Number, default: null },
    description: { type: String, trim: true, default: '' },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'SuperAdmin' }
  },
  { timestamps: true }
);

export const SubscriptionPlan = mongoose.model('SubscriptionPlan', subscriptionPlanSchema);
