import { RentInvoice } from '../models/RentInvoice.js';
import { PaymentTransaction } from '../models/PaymentTransaction.js';

export function addOneMonth(date) {
  const d = new Date(date);
  const day = d.getDate();
  d.setMonth(d.getMonth() + 1);
  if (d.getDate() < day) {
    d.setDate(0);
  }
  return d;
}

export function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + Number(days));
  return d;
}

export async function createInitialInvoiceAndPayment({
  adminId,
  pgId,
  tenantId,
  cycleStartDate,
  totalAmount,
  paidAmount = 0,
  paymentMode = 'CASH',
  referenceNo = '',
  notes = 'Initial onboarding payment',
  nextPaymentDate = null
}) {
  const cycleEndDate = addOneMonth(cycleStartDate);
  const normalizedPaid = Math.min(Math.max(Number(paidAmount) || 0, 0), Number(totalAmount));
  const dueAmount = Math.max(Number(totalAmount) - normalizedPaid, 0);

  let status = 'UNPAID';
  if (dueAmount === 0) status = 'PAID';
  else if (normalizedPaid > 0) status = 'PARTIAL';

  const resolvedNextPaymentDate =
    dueAmount > 0 ? (nextPaymentDate ? new Date(nextPaymentDate) : cycleEndDate) : null;

  const invoice = await RentInvoice.create({
    adminId,
    pgId,
    tenantId,
    cycleStartDate,
    cycleEndDate,
    totalAmount,
    paidAmount: normalizedPaid,
    dueAmount,
    nextPaymentDate: resolvedNextPaymentDate,
    status
  });

  if (normalizedPaid > 0) {
    await PaymentTransaction.create({
      invoiceId: invoice._id,
      tenantId,
      adminId,
      amount: normalizedPaid,
      paymentMode,
      referenceNo,
      notes
    });
  }

  return invoice;
}

export async function recordInvoicePayment({
  invoice,
  amount,
  paymentMode = 'CASH',
  referenceNo = '',
  notes = '',
  nextPaymentDate = null
}) {
  const payAmount = Number(amount);
  if (!Number.isFinite(payAmount) || payAmount <= 0) {
    const err = new Error('Payment amount must be greater than zero');
    err.statusCode = 400;
    throw err;
  }
  if (payAmount > invoice.dueAmount) {
    const err = new Error(`Payment cannot exceed remaining due amount of ${invoice.dueAmount}`);
    err.statusCode = 400;
    throw err;
  }

  invoice.paidAmount += payAmount;
  invoice.dueAmount = Math.max(invoice.totalAmount - invoice.paidAmount, 0);

  if (invoice.dueAmount === 0) {
    invoice.status = 'PAID';
    invoice.nextPaymentDate = null;
  } else {
    invoice.status = 'PARTIAL';
    if (nextPaymentDate) {
      invoice.nextPaymentDate = new Date(nextPaymentDate);
    }
  }

  await invoice.save();

  const transaction = await PaymentTransaction.create({
    invoiceId: invoice._id,
    tenantId: invoice.tenantId,
    adminId: invoice.adminId,
    amount: payAmount,
    paymentMode,
    referenceNo,
    notes
  });

  return { invoice, transaction };
}
