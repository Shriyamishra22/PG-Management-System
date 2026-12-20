import fs from 'fs';
import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin.js';
import { AdminSubscription } from '../models/AdminSubscription.js';
import { MasterRoomType } from '../models/MasterRoomType.js';
import { MasterFacility } from '../models/MasterFacility.js';
import { PGProperty } from '../models/PGProperty.js';
import { Room } from '../models/Room.js';
import { Tenant } from '../models/Tenant.js';
import { RentInvoice } from '../models/RentInvoice.js';
import { PaymentTransaction } from '../models/PaymentTransaction.js';
import { Notification } from '../models/Notification.js';
import { signToken } from '../middlewares/auth.middleware.js';
import { asyncHandler } from '../middlewares/errorHandler.js';
import { getKycFilePath } from '../middlewares/upload.middleware.js';
import { generateUniquePgSlug } from '../services/slugService.js';
import { createInitialInvoiceAndPayment, recordInvoicePayment } from '../services/billingService.js';
import { seedDefaultMastersForAdmin } from '../seeds/seedInitialData.js';
import { env } from '../config/env.js';

function formatPgWithUrl(pg) {
  return {
    ...pg,
    publicFormUrl: `${env.publicFormBaseUrl}/apply/${pg.slug}`
  };
}

export const loginAdmin = asyncHandler(async (req, res) => {
  const { mobileNumber, password } = req.body;
  if (!mobileNumber || !password) {
    return res.status(400).json({ message: 'Mobile number and password are required' });
  }

  const admin = await Admin.findOne({ mobileNumber: String(mobileNumber).trim() })
    .select('+passwordHash')
    .populate('currentPlanId');

  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
    return res.status(401).json({ message: 'Invalid mobile number or password' });
  }

  if (admin.isBlocked) {
    return res.status(403).json({
      code: 'ACCOUNT_BLOCKED',
      message: admin.blockReason || 'Your account has been blocked by the platform operator'
    });
  }

  const isExpired = new Date(admin.subscriptionEndDate) < new Date();
  if (isExpired && admin.subscriptionStatus !== 'EXPIRED') {
    admin.subscriptionStatus = 'EXPIRED';
    await admin.save();
  }

  const token = signToken({ id: admin._id, role: 'ADMIN' });
  return res.json({
    token,
    admin: {
      id: admin._id,
      name: admin.name,
      mobileNumber: admin.mobileNumber,
      email: admin.email,
      address: admin.address,
      subscriptionStatus: isExpired ? 'EXPIRED' : 'ACTIVE',
      subscriptionEndDate: admin.subscriptionEndDate,
      currentPlan: admin.currentPlanId
    }
  });
});

export const getProfile = asyncHandler(async (req, res) => {
  const admin = req.admin;
  const now = new Date();
  const isExpired = new Date(admin.subscriptionEndDate) < now;
  const daysRemaining = Math.max(
    Math.ceil((new Date(admin.subscriptionEndDate) - now) / (1000 * 60 * 60 * 24)),
    0
  );

  return res.json({
    admin: {
      id: admin._id,
      name: admin.name,
      mobileNumber: admin.mobileNumber,
      email: admin.email,
      address: admin.address,
      subscriptionStartDate: admin.subscriptionStartDate,
      subscriptionEndDate: admin.subscriptionEndDate,
      subscriptionStatus: isExpired ? 'EXPIRED' : 'ACTIVE',
      daysRemaining,
      currentPlan: admin.currentPlanId
    }
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, address, currentPassword, newPassword } = req.body;
  const admin = await Admin.findById(req.admin._id).select('+passwordHash');

  if (name) admin.name = name.trim();
  if (address !== undefined) admin.address = address.trim();

  if (newPassword) {
    if (!currentPassword || !(await bcrypt.compare(currentPassword, admin.passwordHash))) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }
    admin.passwordHash = await bcrypt.hash(newPassword, 10);
  }

  await admin.save();
  return res.json({
    admin: {
      id: admin._id,
      name: admin.name,
      mobileNumber: admin.mobileNumber,
      email: admin.email,
      address: admin.address
    }
  });
});

export const getSubscriptionDetails = asyncHandler(async (req, res) => {
  const admin = req.admin;
  const history = await AdminSubscription.find({ adminId: admin._id })
    .sort({ createdAt: -1 })
    .lean();
  const now = new Date();
  const isExpired = new Date(admin.subscriptionEndDate) < now;
  const daysRemaining = Math.max(
    Math.ceil((new Date(admin.subscriptionEndDate) - now) / (1000 * 60 * 60 * 24)),
    0
  );

  return res.json({
    current: {
      plan: admin.currentPlanId,
      startDate: admin.subscriptionStartDate,
      endDate: admin.subscriptionEndDate,
      status: isExpired ? 'EXPIRED' : 'ACTIVE',
      daysRemaining
    },
    history
  });
});

export const getDashboardSummary = asyncHandler(async (req, res) => {
  const adminId = req.admin._id;
  const range = ['7d', 'month', 'year'].includes(req.query.range) ? req.query.range : '7d';
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  const startOfYear = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);

  const [
    pgCount,
    rooms,
    pendingCount,
    activeTenantsCount,
    openInvoices,
    allTransactions,
    unreadNotifications
  ] = await Promise.all([
    PGProperty.countDocuments({ adminId, isActive: true }),
    Room.find({ adminId, isActive: true })
      .populate('pgId', 'name')
      .populate('roomTypeId', 'name')
      .select('roomNumber capacity occupiedBeds baseRent pgId roomTypeId')
      .lean(),
    Tenant.countDocuments({ adminId, status: 'PENDING' }),
    Tenant.countDocuments({ adminId, status: 'ACTIVE' }),
    RentInvoice.find({ adminId, status: { $in: ['UNPAID', 'PARTIAL'] }, dueAmount: { $gt: 0 } })
      .populate('pgId', 'name')
      .populate({
        path: 'tenantId',
        select: 'fullName mobileNumber fatherMobileNumber status roomId',
        populate: { path: 'roomId', select: 'roomNumber' }
      })
      .sort({ nextPaymentDate: 1 })
      .lean(),
    PaymentTransaction.find({ adminId, paidAt: { $gte: startOfYear } })
      .select('amount paidAt')
      .lean(),
    Notification.countDocuments({ adminId, isRead: false })
  ]);

  const totalBeds = rooms.reduce((sum, r) => sum + r.capacity, 0);
  const occupiedBeds = rooms.reduce((sum, r) => sum + r.occupiedBeds, 0);
  const vacantRooms = rooms.filter((r) => r.occupiedBeds < r.capacity);
  const totalDueAmount = openInvoices.reduce((sum, inv) => sum + inv.dueAmount, 0);

  const thisMonthCollected = allTransactions
    .filter((t) => new Date(t.paidAt) >= startOfMonth)
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const allTimeAgg = await PaymentTransaction.aggregate([
    { $match: { adminId } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
  const totalCollectedAmount = allTimeAgg[0]?.total || 0;

  // Today's & overdue payment reminders (active tenants only)
  const todayReminders = openInvoices.filter(
    (inv) =>
      inv.tenantId?.status === 'ACTIVE' &&
      inv.nextPaymentDate &&
      new Date(inv.nextPaymentDate) <= endOfToday
  );
  const todayRemindersDueAmount = todayReminders.reduce((sum, inv) => sum + inv.dueAmount, 0);

  // Build chart series based on range (7d, month, year)
  let chartSeries = [];
  if (range === '7d') {
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(startOfToday);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      chartSeries.push({ key, label, collected: 0 });
    }
    for (const tx of allTransactions) {
      const key = new Date(tx.paidAt).toISOString().slice(0, 10);
      const bucket = chartSeries.find((b) => b.key === key);
      if (bucket) bucket.collected += Number(tx.amount || 0);
    }
  } else if (range === 'month') {
    chartSeries = [
      { label: 'Wk 1', min: 1, max: 7, collected: 0 },
      { label: 'Wk 2', min: 8, max: 14, collected: 0 },
      { label: 'Wk 3', min: 15, max: 21, collected: 0 },
      { label: 'Wk 4', min: 22, max: 28, collected: 0 },
      { label: 'Wk 5', min: 29, max: 31, collected: 0 }
    ];
    for (const tx of allTransactions) {
      const d = new Date(tx.paidAt);
      if (d >= startOfMonth) {
        const day = d.getDate();
        const bucket = chartSeries.find((b) => day >= b.min && day <= b.max);
        if (bucket) bucket.collected += Number(tx.amount || 0);
      }
    }
  } else {
    for (let m = 0; m < 12; m += 1) {
      const d = new Date(now.getFullYear(), m, 1);
      chartSeries.push({
        monthIndex: m,
        label: d.toLocaleDateString('en-US', { month: 'short' }),
        collected: 0
      });
    }
    for (const tx of allTransactions) {
      const d = new Date(tx.paidAt);
      if (d.getFullYear() === now.getFullYear()) {
        chartSeries[d.getMonth()].collected += Number(tx.amount || 0);
      }
    }
  }

  return res.json({
    stats: {
      pgCount,
      totalRooms: rooms.length,
      vacantRoomsCount: vacantRooms.length,
      occupiedRoomsCount: Math.max(rooms.length - vacantRooms.length, 0),
      totalBeds,
      occupiedBeds,
      vacantBeds: Math.max(totalBeds - occupiedBeds, 0),
      pendingApplications: pendingCount,
      activeTenants: activeTenantsCount,
      thisMonthCollected,
      totalCollectedAmount,
      totalDueAmount,
      dueInvoiceCount: openInvoices.length,
      todayRemindersCount: todayReminders.length,
      todayRemindersDueAmount,
      unreadNotifications
    },
    range,
    chartSeries,
    todayRemindersPreview: todayReminders.slice(0, 5),
    vacantRoomsPreview: vacantRooms.slice(0, 5)
  });
});

export const getTodayReminders = asyncHandler(async (req, res) => {
  const adminId = req.admin._id;
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  const sevenDaysLater = new Date(endOfToday);
  sevenDaysLater.setDate(sevenDaysLater.getDate() + 7);

  const openInvoices = await RentInvoice.find({
    adminId,
    status: { $in: ['UNPAID', 'PARTIAL'] },
    dueAmount: { $gt: 0 },
    nextPaymentDate: { $ne: null }
  })
    .populate('pgId', 'name')
    .populate({
      path: 'tenantId',
      select: 'fullName mobileNumber fatherName fatherMobileNumber status roomId',
      populate: { path: 'roomId', select: 'roomNumber' }
    })
    .sort({ nextPaymentDate: 1 })
    .lean();

  const activeReminders = openInvoices.filter((inv) => inv.tenantId?.status === 'ACTIVE');

  const dueToday = [];
  const overdue = [];
  const upcoming = [];

  for (const inv of activeReminders) {
    const dueDate = new Date(inv.nextPaymentDate);
    if (dueDate < startOfToday) {
      overdue.push({ ...inv, reminderCategory: 'OVERDUE' });
    } else if (dueDate <= endOfToday) {
      dueToday.push({ ...inv, reminderCategory: 'DUE_TODAY' });
    } else if (dueDate <= sevenDaysLater) {
      upcoming.push({ ...inv, reminderCategory: 'UPCOMING' });
    }
  }

  return res.json({
    summary: {
      dueTodayCount: dueToday.length,
      overdueCount: overdue.length,
      upcomingCount: upcoming.length,
      todayTotalAmount: [...dueToday, ...overdue].reduce((s, i) => s + i.dueAmount, 0)
    },
    dueToday,
    overdue,
    upcoming
  });
});

export const getMasters = asyncHandler(async (req, res) => {
  const adminId = req.admin._id;
  const includeAll = req.query.all === 'true';

  const existingCount = await MasterRoomType.countDocuments({ adminId });
  if (existingCount === 0) {
    await seedDefaultMastersForAdmin(adminId);
  }

  const filter = includeAll ? { adminId } : { adminId, isActive: true };
  const [roomTypes, facilities] = await Promise.all([
    MasterRoomType.find(filter).sort({ defaultCapacity: 1, name: 1 }).lean(),
    MasterFacility.find(filter).sort({ name: 1 }).lean()
  ]);
  return res.json({ roomTypes, facilities });
});

export const createRoomType = asyncHandler(async (req, res) => {
  const { name, defaultCapacity } = req.body;
  if (!name || !defaultCapacity) {
    return res.status(400).json({ message: 'Room type name and default capacity are required' });
  }
  const roomType = await MasterRoomType.create({
    adminId: req.admin._id,
    name: name.trim(),
    defaultCapacity: Number(defaultCapacity)
  });
  return res.status(201).json({ roomType });
});

export const updateRoomType = asyncHandler(async (req, res) => {
  const roomType = await MasterRoomType.findOneAndUpdate(
    { _id: req.params.id, adminId: req.admin._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!roomType) return res.status(404).json({ message: 'Room type not found' });
  return res.json({ roomType });
});

export const createFacility = asyncHandler(async (req, res) => {
  const { name, code } = req.body;
  if (!name) return res.status(400).json({ message: 'Facility name is required' });
  const facility = await MasterFacility.create({
    adminId: req.admin._id,
    name: name.trim(),
    code: code || name.trim().toLowerCase().replace(/\s+/g, '-')
  });
  return res.status(201).json({ facility });
});

export const updateFacility = asyncHandler(async (req, res) => {
  const facility = await MasterFacility.findOneAndUpdate(
    { _id: req.params.id, adminId: req.admin._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!facility) return res.status(404).json({ message: 'Facility not found' });
  return res.json({ facility });
});

export const listPGs = asyncHandler(async (req, res) => {
  const adminId = req.admin._id;
  const pgs = await PGProperty.find({ adminId }).sort({ createdAt: -1 }).lean();

  const [roomStats, pendingStats, activeTenantStats] = await Promise.all([
    Room.aggregate([
      { $match: { adminId } },
      {
        $group: {
          _id: '$pgId',
          roomCount: { $sum: 1 },
          totalBeds: { $sum: '$capacity' },
          occupiedBeds: { $sum: '$occupiedBeds' }
        }
      }
    ]),
    Tenant.aggregate([
      { $match: { adminId, status: 'PENDING' } },
      { $group: { _id: '$pgId', count: { $sum: 1 } } }
    ]),
    Tenant.aggregate([
      { $match: { adminId, status: 'ACTIVE' } },
      { $group: { _id: '$pgId', count: { $sum: 1 } } }
    ])
  ]);

  const roomMap = new Map(roomStats.map((r) => [String(r._id), r]));
  const pendingMap = new Map(pendingStats.map((p) => [String(p._id), p.count]));
  const activeMap = new Map(activeTenantStats.map((a) => [String(a._id), a.count]));

  const enriched = pgs.map((pg) => {
    const rs = roomMap.get(String(pg._id)) || { roomCount: 0, totalBeds: 0, occupiedBeds: 0 };
    return formatPgWithUrl({
      ...pg,
      roomCount: rs.roomCount,
      totalBeds: rs.totalBeds,
      occupiedBeds: rs.occupiedBeds,
      pendingApplications: pendingMap.get(String(pg._id)) || 0,
      activeTenants: activeMap.get(String(pg._id)) || 0
    });
  });

  return res.json({ pgs: enriched });
});

export const createPG = asyncHandler(async (req, res) => {
  const admin = req.admin;
  const { name, address, city = '', contactPhone = '', customSlug = '' } = req.body;
  if (!name || !address) {
    return res.status(400).json({ message: 'PG name and address are required' });
  }

  const slug = await generateUniquePgSlug(name, customSlug);
  const pg = await PGProperty.create({
    adminId: admin._id,
    name: name.trim(),
    slug,
    address: address.trim(),
    city: city.trim(),
    contactPhone: contactPhone.trim()
  });

  return res.status(201).json({ pg: formatPgWithUrl(pg.toObject()) });
});

export const updatePG = asyncHandler(async (req, res) => {
  const { name, address, city, contactPhone, isActive } = req.body;
  const pg = await PGProperty.findOneAndUpdate(
    { _id: req.params.pgId, adminId: req.admin._id },
    {
      ...(name !== undefined && { name: name.trim() }),
      ...(address !== undefined && { address: address.trim() }),
      ...(city !== undefined && { city: city.trim() }),
      ...(contactPhone !== undefined && { contactPhone: contactPhone.trim() }),
      ...(isActive !== undefined && { isActive: Boolean(isActive) })
    },
    { new: true, runValidators: true }
  ).lean();

  if (!pg) return res.status(404).json({ message: 'PG property not found' });
  return res.json({ pg: formatPgWithUrl(pg) });
});

export const listRoomsByPG = asyncHandler(async (req, res) => {
  const pg = await PGProperty.findOne({ _id: req.params.pgId, adminId: req.admin._id }).lean();
  if (!pg) return res.status(404).json({ message: 'PG property not found' });

  const [rooms, activeTenants] = await Promise.all([
    Room.find({ pgId: pg._id, adminId: req.admin._id })
      .populate('roomTypeId', 'name defaultCapacity')
      .populate('facilityIds', 'name code')
      .sort({ roomNumber: 1 })
      .lean(),
    Tenant.find({ pgId: pg._id, adminId: req.admin._id, status: 'ACTIVE' })
      .select('fullName mobileNumber packageType monthlyRent roomId')
      .lean()
  ]);

  const tenantMap = new Map();
  for (const t of activeTenants) {
    const key = String(t.roomId);
    if (!tenantMap.has(key)) tenantMap.set(key, []);
    tenantMap.get(key).push(t);
  }

  const enrichedRooms = rooms.map((r) => ({
    ...r,
    residents: tenantMap.get(String(r._id)) || []
  }));

  return res.json({ pg: formatPgWithUrl(pg), rooms: enrichedRooms });
});

export const addRoomsToPG = asyncHandler(async (req, res) => {
  const admin = req.admin;
  const pg = await PGProperty.findOne({ _id: req.params.pgId, adminId: admin._id });
  if (!pg) return res.status(404).json({ message: 'PG property not found' });

  const {
    roomNumber,
    bulkCount = 1,
    startingNumber = 101,
    roomPrefix = '',
    roomTypeId,
    facilityIds = [],
    capacity,
    baseRent,
    foodAddonRent = 0
  } = req.body;

  if (!roomTypeId || baseRent === undefined) {
    return res.status(400).json({ message: 'Room type and base rent are required' });
  }

  const roomType = await MasterRoomType.findOne({ _id: roomTypeId, adminId: admin._id });
  if (!roomType) return res.status(404).json({ message: 'Room type not found' });

  const resolvedCapacity = capacity ? Number(capacity) : roomType.defaultCapacity;
  const count = Math.min(Math.max(Number(bulkCount) || 1, 1), 50);

  const docsToInsert = [];
  if (count === 1 && roomNumber) {
    docsToInsert.push({
      pgId: pg._id,
      adminId: admin._id,
      roomNumber: String(roomNumber).trim(),
      roomTypeId: roomType._id,
      facilityIds,
      capacity: resolvedCapacity,
      baseRent: Number(baseRent),
      foodAddonRent: Number(foodAddonRent) || 0
    });
  } else {
    const startNum = Number(startingNumber) || 101;
    for (let i = 0; i < count; i += 1) {
      docsToInsert.push({
        pgId: pg._id,
        adminId: admin._id,
        roomNumber: `${roomPrefix}${startNum + i}`,
        roomTypeId: roomType._id,
        facilityIds,
        capacity: resolvedCapacity,
        baseRent: Number(baseRent),
        foodAddonRent: Number(foodAddonRent) || 0
      });
    }
  }

  const created = await Room.insertMany(docsToInsert);
  const populated = await Room.find({ _id: { $in: created.map((r) => r._id) } })
    .populate('roomTypeId', 'name defaultCapacity')
    .populate('facilityIds', 'name code')
    .lean();

  return res.status(201).json({ rooms: populated });
});

export const updateRoom = asyncHandler(async (req, res) => {
  const { roomNumber, roomTypeId, facilityIds, capacity, baseRent, foodAddonRent, isActive } =
    req.body;

  const existing = await Room.findOne({ _id: req.params.roomId, adminId: req.admin._id });
  if (!existing) return res.status(404).json({ message: 'Room not found' });

  if (capacity !== undefined && Number(capacity) < existing.occupiedBeds) {
    return res.status(400).json({
      message: `Capacity cannot be lower than current occupied beds (${existing.occupiedBeds})`
    });
  }

  if (roomNumber !== undefined) existing.roomNumber = String(roomNumber).trim();
  if (roomTypeId !== undefined) existing.roomTypeId = roomTypeId;
  if (facilityIds !== undefined) existing.facilityIds = facilityIds;
  if (capacity !== undefined) existing.capacity = Number(capacity);
  if (baseRent !== undefined) existing.baseRent = Number(baseRent);
  if (foodAddonRent !== undefined) existing.foodAddonRent = Number(foodAddonRent);
  if (isActive !== undefined) existing.isActive = Boolean(isActive);

  await existing.save();
  const updated = await Room.findById(existing._id)
    .populate('roomTypeId', 'name defaultCapacity')
    .populate('facilityIds', 'name code')
    .lean();

  return res.json({ room: updated });
});

export const listTenants = asyncHandler(async (req, res) => {
  const { status, pgId } = req.query;
  const query = { adminId: req.admin._id };
  if (status) query.status = status;
  if (pgId) query.pgId = pgId;

  const tenants = await Tenant.find(query)
    .populate('pgId', 'name slug')
    .populate({
      path: 'roomId',
      select: 'roomNumber baseRent foodAddonRent capacity occupiedBeds roomTypeId',
      populate: { path: 'roomTypeId', select: 'name' }
    })
    .sort({ createdAt: -1 })
    .lean();

  return res.json({ tenants });
});

export const getTenantDetails = asyncHandler(async (req, res) => {
  const tenant = await Tenant.findOne({
    _id: req.params.tenantId,
    adminId: req.admin._id
  })
    .populate('pgId', 'name slug address')
    .populate({
      path: 'roomId',
      populate: [
        { path: 'roomTypeId', select: 'name' },
        { path: 'facilityIds', select: 'name' }
      ]
    })
    .lean();

  if (!tenant) return res.status(404).json({ message: 'Tenant not found' });

  const [invoices, transactions] = await Promise.all([
    RentInvoice.find({ tenantId: tenant._id }).sort({ cycleStartDate: -1 }).lean(),
    PaymentTransaction.find({ tenantId: tenant._id }).sort({ paidAt: -1 }).lean()
  ]);

  return res.json({ tenant, invoices, transactions });
});

export const streamTenantKycImage = asyncHandler(async (req, res) => {
  const { tenantId, side } = req.params;
  if (!['front', 'back'].includes(side)) {
    return res.status(400).json({ message: 'KYC side must be front or back' });
  }
  const tenant = await Tenant.findOne({ _id: tenantId, adminId: req.admin._id }).lean();
  if (!tenant) return res.status(404).json({ message: 'Tenant not found' });

  const fileName = side === 'front' ? tenant.aadhaarFrontFile : tenant.aadhaarBackFile;
  const fullPath = getKycFilePath(fileName);
  if (!fs.existsSync(fullPath)) {
    return res.status(404).json({ message: 'KYC image file not found' });
  }
  return res.sendFile(fullPath);
});

export const assignRoomToTenant = asyncHandler(async (req, res) => {
  const adminId = req.admin._id;
  const {
    roomId,
    packageType,
    monthlyRent,
    paidAmount = 0,
    paymentMode = 'CASH',
    referenceNo = '',
    nextPaymentDate = null,
    notes = 'Initial onboarding payment'
  } = req.body;

  if (!roomId || !['ROOM_ONLY', 'ROOM_WITH_FOOD'].includes(packageType)) {
    return res.status(400).json({ message: 'Valid room and package type are required' });
  }

  const tenant = await Tenant.findOne({ _id: req.params.tenantId, adminId });
  if (!tenant) return res.status(404).json({ message: 'Tenant application not found' });
  if (tenant.status !== 'PENDING') {
    return res.status(400).json({ message: `Tenant is already ${tenant.status}` });
  }

  const room = await Room.findOneAndUpdate(
    {
      _id: roomId,
      pgId: tenant.pgId,
      adminId,
      isActive: true,
      $expr: { $lt: ['$occupiedBeds', '$capacity'] }
    },
    { $inc: { occupiedBeds: 1 } },
    { new: true }
  );

  if (!room) {
    return res.status(409).json({ message: 'Selected room is full or unavailable in this PG' });
  }

  const computedRent =
    monthlyRent !== undefined
      ? Number(monthlyRent)
      : room.baseRent + (packageType === 'ROOM_WITH_FOOD' ? room.foodAddonRent : 0);

  const numericPaid = Number(paidAmount) || 0;
  if (numericPaid < computedRent && !nextPaymentDate) {
    // Roll back bed increment before returning error
    await Room.updateOne({ _id: room._id }, { $inc: { occupiedBeds: -1 } });
    return res.status(400).json({
      message: 'Next payment date is required when full monthly rent is not paid upfront'
    });
  }

  const billingStartDate = new Date();
  tenant.roomId = room._id;
  tenant.packageType = packageType;
  tenant.monthlyRent = computedRent;
  tenant.billingStartDate = billingStartDate;
  tenant.billingDayOfMonth = billingStartDate.getDate();
  tenant.status = 'ACTIVE';
  await tenant.save();

  const invoice = await createInitialInvoiceAndPayment({
    adminId,
    pgId: tenant.pgId,
    tenantId: tenant._id,
    cycleStartDate: billingStartDate,
    totalAmount: computedRent,
    paidAmount: numericPaid,
    paymentMode,
    referenceNo,
    notes,
    nextPaymentDate
  });

  return res.json({ tenant, room, invoice });
});

export const createManualTenant = asyncHandler(async (req, res) => {
  const adminId = req.admin._id;
  const {
    pgId,
    roomId,
    fullName,
    mobileNumber,
    fatherName,
    fatherMobileNumber,
    address = '',
    packageType = 'ROOM_ONLY',
    monthlyRent,
    paidAmount = 0,
    paymentMode = 'CASH',
    nextPaymentDate = null,
    notes = 'Manual onboarding'
  } = req.body;

  if (!pgId || !roomId || !fullName || !mobileNumber || !fatherName || !fatherMobileNumber) {
    return res.status(400).json({
      message: 'PG, room, student name, mobile, father name, and father mobile are required'
    });
  }

  if (!['ROOM_ONLY', 'ROOM_WITH_FOOD'].includes(packageType)) {
    return res.status(400).json({ message: 'Invalid package type' });
  }

  const room = await Room.findOneAndUpdate(
    {
      _id: roomId,
      pgId,
      adminId,
      isActive: true,
      $expr: { $lt: ['$occupiedBeds', '$capacity'] }
    },
    { $inc: { occupiedBeds: 1 } },
    { new: true }
  );

  if (!room) {
    return res.status(409).json({ message: 'Selected room is full or unavailable' });
  }

  const computedRent =
    monthlyRent !== undefined
      ? Number(monthlyRent)
      : room.baseRent + (packageType === 'ROOM_WITH_FOOD' ? room.foodAddonRent : 0);

  const numericPaid = Number(paidAmount) || 0;
  if (numericPaid < computedRent && !nextPaymentDate) {
    await Room.updateOne({ _id: room._id }, { $inc: { occupiedBeds: -1 } });
    return res.status(400).json({
      message: 'Next payment date is required when full monthly rent is not paid upfront'
    });
  }

  const billingStartDate = new Date();
  const tenant = await Tenant.create({
    adminId,
    pgId,
    roomId: room._id,
    fullName: fullName.trim(),
    mobileNumber: mobileNumber.trim(),
    fatherName: fatherName.trim(),
    fatherMobileNumber: fatherMobileNumber.trim(),
    address: address.trim(),
    packageType,
    monthlyRent: computedRent,
    billingStartDate,
    billingDayOfMonth: billingStartDate.getDate(),
    status: 'ACTIVE'
  });

  const invoice = await createInitialInvoiceAndPayment({
    adminId,
    pgId,
    tenantId: tenant._id,
    cycleStartDate: billingStartDate,
    totalAmount: computedRent,
    paidAmount: numericPaid,
    paymentMode,
    notes,
    nextPaymentDate
  });

  return res.status(201).json({ tenant, room, invoice });
});

export const rejectApplication = asyncHandler(async (req, res) => {
  const tenant = await Tenant.findOneAndUpdate(
    { _id: req.params.tenantId, adminId: req.admin._id, status: 'PENDING' },
    { $set: { status: 'REJECTED' } },
    { new: true }
  );
  if (!tenant) return res.status(404).json({ message: 'Pending application not found' });
  return res.json({ tenant });
});

export const vacateTenant = asyncHandler(async (req, res) => {
  const tenant = await Tenant.findOne({
    _id: req.params.tenantId,
    adminId: req.admin._id,
    status: 'ACTIVE'
  });
  if (!tenant) return res.status(404).json({ message: 'Active tenant not found' });

  if (tenant.roomId) {
    await Room.updateOne(
      { _id: tenant.roomId, occupiedBeds: { $gt: 0 } },
      { $inc: { occupiedBeds: -1 } }
    );
  }

  tenant.status = 'VACATED';
  tenant.vacatedAt = new Date();
  await tenant.save();

  return res.json({ tenant });
});

export const listInvoices = asyncHandler(async (req, res) => {
  const { status, pgId, tenantId } = req.query;
  const query = { adminId: req.admin._id };
  if (status) query.status = status;
  if (pgId) query.pgId = pgId;
  if (tenantId) query.tenantId = tenantId;

  const invoices = await RentInvoice.find(query)
    .populate('pgId', 'name slug')
    .populate({
      path: 'tenantId',
      select: 'fullName mobileNumber packageType status roomId',
      populate: { path: 'roomId', select: 'roomNumber' }
    })
    .sort({ nextPaymentDate: 1, createdAt: -1 })
    .lean();

  return res.json({ invoices });
});

export const addInvoicePayment = asyncHandler(async (req, res) => {
  const { amount, paymentMode = 'CASH', referenceNo = '', notes = '', nextPaymentDate } = req.body;
  const invoice = await RentInvoice.findOne({
    _id: req.params.invoiceId,
    adminId: req.admin._id
  });
  if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

  const remainingAfter = invoice.dueAmount - Number(amount || 0);
  if (remainingAfter > 0 && !nextPaymentDate && !invoice.nextPaymentDate) {
    return res.status(400).json({ message: 'Next payment date is required for partial payments' });
  }

  const result = await recordInvoicePayment({
    invoice,
    amount,
    paymentMode,
    referenceNo,
    notes,
    nextPaymentDate
  });

  return res.json(result);
});

export const listNotifications = asyncHandler(async (req, res) => {
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ adminId: req.admin._id }).sort({ createdAt: -1 }).limit(60).lean(),
    Notification.countDocuments({ adminId: req.admin._id, isRead: false })
  ]);

  return res.json({ notifications, unreadCount });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, adminId: req.admin._id },
    { $set: { isRead: true } },
    { new: true }
  );
  if (!notification) return res.status(404).json({ message: 'Notification not found' });
  return res.json({ notification });
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ adminId: req.admin._id, isRead: false }, { $set: { isRead: true } });
  return res.json({ ok: true });
});
