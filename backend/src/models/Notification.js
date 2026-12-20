import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true, index: true },
    pgId: { type: mongoose.Schema.Types.ObjectId, ref: 'PGProperty', default: null },
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', default: null },
    invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'RentInvoice', default: null },
    type: {
      type: String,
      enum: [
        'NEW_FORM_SUBMISSION',
        'RENT_UPCOMING',
        'RENT_URGENT',
        'RENT_DUE_TODAY',
        'RENT_OVERDUE',
        'SUBSCRIPTION_ALERT'
      ],
      required: true
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    triggerKey: { type: String, default: undefined },
    isRead: { type: Boolean, default: false }
  },
  { timestamps: true }
);

notificationSchema.index({ adminId: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ triggerKey: 1 }, { unique: true, sparse: true });

export const Notification = mongoose.model('Notification', notificationSchema);
