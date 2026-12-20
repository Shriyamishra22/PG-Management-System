import bcrypt from 'bcryptjs';
import { SuperAdmin } from '../models/SuperAdmin.js';
import { SubscriptionPlan } from '../models/SubscriptionPlan.js';
import { Admin } from '../models/Admin.js';
import { AdminSubscription } from '../models/AdminSubscription.js';
import { PGProperty } from '../models/PGProperty.js';
import { Tenant } from '../models/Tenant.js';
import { signToken } from '../middlewares/auth.middleware.js';
import { asyncHandler } from '../middlewares/errorHandler.js';
import { addDays } from '../services/billingService.js';
import { seedDefaultMastersForAdmin } from '../seeds/seedInitialData.js';

export const loginSuperAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const superAdmin = await SuperAdmin.findOne({ email: String(email).toLowerCase() }).select(
    '+passwordHash'
  );
  if (!superAdmin || !(await bcrypt.compare(password, superAdmin.passwordHash))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  if (!superAdmin.isActive) {
    return res.status(403).json({ message: 'Super Admin account is inactive' });
  }

  superAdmin.lastLoginAt = new Date();
  await superAdmin.save();

  const token = signToken({ id: superAdmin._id, role: 'SUPER_ADMIN' });
  return res.json({
    token,
    user: {
      id: superAdmin._id,
      name: superAdmin.name,
      email: superAdmin.email
    }
  });
});

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [
    totalAdmins,
    blockedAdmins,
    expiredAdmins,
    totalPGs,
    activeTenants,
    revenueAgg,
    recentAdmins,
    recentSubscriptions
  ] = await Promise.all([
    Admin.countDocuments(),
    Admin.countDocuments({ isBlocked: true }),
    Admin.countDocuments({ subscriptionEndDate: { $lt: now }, isBlocked: false }),
    PGProperty.countDocuments(),
    Tenant.countDocuments({ status: 'ACTIVE' }),
    AdminSubscription.aggregate([{ $group: { _id: null, total: { $sum: '$amountPaid' } } }]),
    Admin.find()
      .populate('currentPlanId', 'name planType durationInDays price')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    AdminSubscription.find({ createdAt: { $gte: sixMonthsAgo } })
      .select('amountPaid createdAt')
      .lean()
  ]);

  const monthBuckets = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const label = d.toLocaleDateString('en-US', { month: 'short' });
    monthBuckets.push({ key, label, revenue: 0, subscriptions: 0 });
  }

  for (const sub of recentSubscriptions) {
    const d = new Date(sub.createdAt);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const bucket = monthBuckets.find((b) => b.key === key);
    if (bucket) {
      bucket.revenue += Number(sub.amountPaid || 0);
      bucket.subscriptions += 1;
    }
  }

  return res.json({
    stats: {
      totalAdmins,
      activeAdmins: Math.max(totalAdmins - blockedAdmins - expiredAdmins, 0),
      blockedAdmins,
      expiredAdmins,
      totalPGs,
      activeTenants,
      subscriptionRevenue: revenueAgg[0]?.total || 0
    },
    monthlyChart: monthBuckets,
    recentAdmins
  });
});

export const listPlans = asyncHandler(async (_req, res) => {
  const plans = await SubscriptionPlan.find().sort({ price: 1, durationInDays: 1 }).lean();
  return res.json({ plans });
});

export const createPlan = asyncHandler(async (req, res) => {
  const { name, planType, durationInDays, price, description } = req.body;
  if (!name || !planType || !durationInDays || price === undefined) {
    return res.status(400).json({ message: 'Name, plan type, duration, and price are required' });
  }
  const plan = await SubscriptionPlan.create({
    name,
    planType,
    durationInDays: Number(durationInDays),
    price: Number(price),
    maxPGs: null,
    maxRooms: null,
    description: description || '',
    createdBy: req.superAdmin._id
  });
  return res.status(201).json({ plan });
});

export const updatePlan = asyncHandler(async (req, res) => {
  const plan = await SubscriptionPlan.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  if (!plan) return res.status(404).json({ message: 'Subscription plan not found' });
  return res.json({ plan });
});

export const listAdmins = asyncHandler(async (req, res) => {
  const { search = '' } = req.query;
  const query = search
    ? {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { mobileNumber: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      }
    : {};

  const admins = await Admin.find(query)
    .populate('currentPlanId', 'name planType durationInDays price')
    .sort({ createdAt: -1 })
    .lean();

  const pgCounts = await PGProperty.aggregate([
    { $group: { _id: '$adminId', count: { $sum: 1 } } }
  ]);
  const countMap = new Map(pgCounts.map((item) => [String(item._id), item.count]));
  const now = new Date();

  const enriched = admins.map((a) => {
    const endDate = new Date(a.subscriptionEndDate);
    const msLeft = endDate - now;
    const daysRemaining = Math.ceil(msLeft / (1000 * 60 * 60 * 24));
    return {
      ...a,
      pgCount: countMap.get(String(a._id)) || 0,
      isExpired: endDate < now,
      daysRemaining: daysRemaining < 0 ? 0 : daysRemaining
    };
  });

  return res.json({ admins: enriched });
});

export const createAdmin = asyncHandler(async (req, res) => {
  const {
    name,
    mobileNumber,
    email,
    password,
    address = '',
    planId,
    customDays,
    amountPaid,
    paymentReference = ''
  } = req.body;

  if (!name || !mobileNumber || !email || !password || !planId) {
    return res
      .status(400)
      .json({ message: 'Name, mobile number, email, password, and subscription plan are required' });
  }

  const plan = await SubscriptionPlan.findById(planId);
  if (!plan || !plan.isActive) {
    return res.status(404).json({ message: 'Selected subscription plan not found' });
  }

  const duration = customDays ? Number(customDays) : plan.durationInDays;
  const startDate = new Date();
  const endDate = addDays(startDate, duration);
  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await Admin.create({
    name,
    mobileNumber,
    email,
    passwordHash,
    address,
    currentPlanId: plan._id,
    subscriptionStartDate: startDate,
    subscriptionEndDate: endDate,
    subscriptionStatus: 'ACTIVE',
    createdBy: req.superAdmin._id
  });

  await AdminSubscription.create({
    adminId: admin._id,
    planId: plan._id,
    planSnapshot: {
      name: plan.name,
      planType: plan.planType,
      durationInDays: duration,
      price: plan.price
    },
    startDate,
    endDate,
    amountPaid: amountPaid !== undefined ? Number(amountPaid) : plan.price,
    paymentReference,
    status: 'ACTIVE',
    assignedBy: req.superAdmin._id
  });

  await seedDefaultMastersForAdmin(admin._id);

  const populated = await Admin.findById(admin._id).populate('currentPlanId').lean();
  return res.status(201).json({ admin: populated });
});

export const toggleBlockAdmin = asyncHandler(async (req, res) => {
  const { isBlocked, blockReason = '' } = req.body;
  const admin = await Admin.findByIdAndUpdate(
    req.params.id,
    {
      isBlocked: Boolean(isBlocked),
      blockReason: isBlocked ? blockReason || 'Blocked by Super Admin' : ''
    },
    { new: true }
  ).populate('currentPlanId');

  if (!admin) return res.status(404).json({ message: 'Admin not found' });
  return res.json({ admin });
});

export const renewAdminSubscription = asyncHandler(async (req, res) => {
  const { planId, customDays, amountPaid, paymentReference = '' } = req.body;
  const admin = await Admin.findById(req.params.id);
  if (!admin) return res.status(404).json({ message: 'Admin not found' });

  const plan = await SubscriptionPlan.findById(planId);
  if (!plan) return res.status(404).json({ message: 'Subscription plan not found' });

  const now = new Date();
  const baseDate = new Date(admin.subscriptionEndDate) > now ? new Date(admin.subscriptionEndDate) : now;
  const duration = customDays ? Number(customDays) : plan.durationInDays;
  const newEndDate = addDays(baseDate, duration);

  await AdminSubscription.updateMany(
    { adminId: admin._id, status: 'ACTIVE' },
    { $set: { status: 'SUPERSEDED' } }
  );

  admin.currentPlanId = plan._id;
  admin.subscriptionStartDate = now;
  admin.subscriptionEndDate = newEndDate;
  admin.subscriptionStatus = 'ACTIVE';
  await admin.save();

  await AdminSubscription.create({
    adminId: admin._id,
    planId: plan._id,
    planSnapshot: {
      name: plan.name,
      planType: plan.planType,
      durationInDays: duration,
      price: plan.price
    },
    startDate: now,
    endDate: newEndDate,
    amountPaid: amountPaid !== undefined ? Number(amountPaid) : plan.price,
    paymentReference,
    status: 'ACTIVE',
    assignedBy: req.superAdmin._id
  });

  const updated = await Admin.findById(admin._id).populate('currentPlanId').lean();
  return res.json({ admin: updated });
});
