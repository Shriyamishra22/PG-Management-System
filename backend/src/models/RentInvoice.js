import mongoose from 'mongoose';

const rentInvoiceSchema = new mongoose.Schema(
  {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true, index: true },
    pgId: { type: mongoose.Schema.Types.ObjectId, ref: 'PGProperty', required: true },
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    cycleStartDate: { type: Date, required: true },
    cycleEndDate: { type: Date, required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    dueAmount: { type: Number, required: true, min: 0 },
    nextPaymentDate: { type: Date, default: null },
    status: { type: String, enum: ['UNPAID', 'PARTIAL', 'PAID'], default: 'UNPAID' }
  },
  { timestamps: true }
);

rentInvoiceSchema.index({ status: 1, nextPaymentDate: 1 });
rentInvoiceSchema.index({ tenantId: 1, cycleStartDate: -1 });

export const RentInvoice = mongoose.model('RentInvoice', rentInvoiceSchema);
