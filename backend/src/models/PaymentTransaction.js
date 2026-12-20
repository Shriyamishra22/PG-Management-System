import mongoose from 'mongoose';

const paymentTransactionSchema = new mongoose.Schema(
  {
    invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'RentInvoice', required: true, index: true },
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
    amount: { type: Number, required: true, min: 1 },
    paymentMode: { type: String, enum: ['CASH', 'UPI', 'BANK_TRANSFER', 'OTHER'], default: 'CASH' },
    referenceNo: { type: String, trim: true, default: '' },
    notes: { type: String, trim: true, default: '' },
    paidAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export const PaymentTransaction = mongoose.model('PaymentTransaction', paymentTransactionSchema);
