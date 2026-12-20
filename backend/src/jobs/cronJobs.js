import cron from 'node-cron';
import { Admin } from '../models/Admin.js';
import { Tenant } from '../models/Tenant.js';
import { RentInvoice } from '../models/RentInvoice.js';
import { createNotification } from '../services/notificationService.js';
import { addOneMonth } from '../services/billingService.js';

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function diffInDays(targetDate, fromDate) {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((startOfDay(targetDate) - startOfDay(fromDate)) / msPerDay);
}

export async function runDailyRentReminders(now = new Date()) {
  const pendingInvoices = await RentInvoice.find({
    status: { $in: ['UNPAID', 'PARTIAL'] },
    dueAmount: { $gt: 0 },
    nextPaymentDate: { $ne: null }
  })
    .populate('tenantId', 'fullName mobileNumber status roomId')
    .populate('pgId', 'name slug')
    .populate('adminId', 'isBlocked subscriptionStatus');

  let sentCount = 0;

  for (const inv of pendingInvoices) {
    if (!inv.tenantId || inv.tenantId.status !== 'ACTIVE') continue;
    if (!inv.adminId || inv.adminId.isBlocked) continue;

    const daysLeft = diffInDays(inv.nextPaymentDate, now);
    const pgName = inv.pgId?.name || 'PG';
    const studentName = inv.tenantId.fullName;

    let type = null;
    let title = '';
    let message = '';
    let milestone = null;

    if (daysLeft === 5 || daysLeft === 3) {
      type = 'RENT_UPCOMING';
      milestone = `T-${daysLeft}`;
      title = `Rent due in ${daysLeft} days`;
      message = `${studentName} (${pgName}) has ₹${inv.dueAmount.toLocaleString('en-IN')} pending. Due on ${new Date(inv.nextPaymentDate).toLocaleDateString('en-IN')}.`;
    } else if (daysLeft === 2 || daysLeft === 1) {
      type = 'RENT_URGENT';
      milestone = `T-${daysLeft}`;
      title = daysLeft === 1 ? 'Rent due tomorrow' : 'Rent due in 2 days';
      message = `${studentName} (${pgName}) owes ₹${inv.dueAmount.toLocaleString('en-IN')}. Next payment date is ${new Date(inv.nextPaymentDate).toLocaleDateString('en-IN')}.`;
    } else if (daysLeft === 0) {
      type = 'RENT_DUE_TODAY';
      milestone = 'T-0';
      title = 'Rent due today';
      message = `${studentName} (${pgName}) has ₹${inv.dueAmount.toLocaleString('en-IN')} due today.`;
    } else if (daysLeft < 0 && [1, 3, 7, 14].includes(Math.abs(daysLeft))) {
      const overdueDays = Math.abs(daysLeft);
      type = 'RENT_OVERDUE';
      milestone = `OVERDUE-${overdueDays}`;
      title = `Rent overdue by ${overdueDays} day${overdueDays > 1 ? 's' : ''}`;
      message = `${studentName} (${pgName}) has ₹${inv.dueAmount.toLocaleString('en-IN')} overdue since ${new Date(inv.nextPaymentDate).toLocaleDateString('en-IN')}.`;
    }

    if (type && milestone) {
      const created = await createNotification({
        adminId: inv.adminId._id,
        pgId: inv.pgId?._id || null,
        tenantId: inv.tenantId._id,
        invoiceId: inv._id,
        type,
        title,
        message,
        triggerKey: `INV_${inv._id}_${milestone}`
      });
      if (created) sentCount += 1;
    }
  }

  return sentCount;
}

export async function runMonthlyCycleGeneration(now = new Date()) {
  const todayStart = startOfDay(now);
  const activeTenants = await Tenant.find({ status: 'ACTIVE' });
  let createdInvoices = 0;

  for (const tenant of activeTenants) {
    const latestInvoice = await RentInvoice.findOne({ tenantId: tenant._id }).sort({
      cycleEndDate: -1
    });
    if (!latestInvoice) continue;

    if (startOfDay(latestInvoice.cycleEndDate) <= todayStart) {
      const nextStart = new Date(latestInvoice.cycleEndDate);
      const nextEnd = addOneMonth(nextStart);
      await RentInvoice.create({
        adminId: tenant.adminId,
        pgId: tenant.pgId,
        tenantId: tenant._id,
        cycleStartDate: nextStart,
        cycleEndDate: nextEnd,
        totalAmount: tenant.monthlyRent,
        paidAmount: 0,
        dueAmount: tenant.monthlyRent,
        nextPaymentDate: nextEnd,
        status: 'UNPAID'
      });
      createdInvoices += 1;
    }
  }

  return createdInvoices;
}

export async function runSubscriptionExpiryCheck(now = new Date()) {
  await Admin.updateMany(
    { subscriptionEndDate: { $lt: now }, subscriptionStatus: 'ACTIVE' },
    { $set: { subscriptionStatus: 'EXPIRED' } }
  );

  const activeAdmins = await Admin.find({ isBlocked: false, subscriptionStatus: 'ACTIVE' });
  let alerts = 0;

  for (const admin of activeAdmins) {
    const daysLeft = diffInDays(admin.subscriptionEndDate, now);
    if (daysLeft === 5 || daysLeft === 1 || daysLeft === 0) {
      const milestone = daysLeft === 0 ? 'EXP_0' : `EXP_${daysLeft}`;
      const dateStamp = startOfDay(admin.subscriptionEndDate).toISOString().slice(0, 10);
      const created = await createNotification({
        adminId: admin._id,
        type: 'SUBSCRIPTION_ALERT',
        title: daysLeft === 0 ? 'Subscription expires today' : `Subscription expires in ${daysLeft} day${daysLeft > 1 ? 's' : ''}`,
        message: 'Renew your subscription plan to avoid interruption to PG and tenant operations.',
        triggerKey: `SUB_${admin._id}_${dateStamp}_${milestone}`
      });
      if (created) alerts += 1;
    }
  }

  return alerts;
}

export function startCronJobs() {
  cron.schedule('0 9 * * *', () => {
    runDailyRentReminders().catch((err) => console.error('Rent reminder cron error:', err));
  });

  cron.schedule('5 0 * * *', () => {
    runMonthlyCycleGeneration().catch((err) => console.error('Cycle generator cron error:', err));
  });

  cron.schedule('0 0 * * *', () => {
    runSubscriptionExpiryCheck().catch((err) => console.error('Subscription expiry cron error:', err));
  });

  console.log('Scheduled background jobs initialized');
}
