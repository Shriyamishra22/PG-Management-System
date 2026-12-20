import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { SuperAdmin } from '../models/SuperAdmin.js';
import { Admin } from '../models/Admin.js';
import { Room } from '../models/Room.js';
import { SubscriptionPlan } from '../models/SubscriptionPlan.js';
import { MasterRoomType } from '../models/MasterRoomType.js';
import { MasterFacility } from '../models/MasterFacility.js';

export async function seedDefaultMastersForAdmin(adminId) {
  const roomTypes = [
    { name: 'Single Room', defaultCapacity: 1 },
    { name: 'Double Sharing', defaultCapacity: 2 },
    { name: 'Triple Sharing', defaultCapacity: 3 },
    { name: 'Four Sharing', defaultCapacity: 4 }
  ];

  for (const rt of roomTypes) {
    await MasterRoomType.findOneAndUpdate(
      { adminId, name: rt.name },
      { $setOnInsert: { ...rt, adminId } },
      { upsert: true, new: true }
    );
  }

  const facilities = [
    { name: 'AC', code: 'ac' },
    { name: 'Cooler', code: 'cooler' },
    { name: 'Geyser', code: 'geyser' },
    { name: 'Wi-Fi', code: 'wifi' },
    { name: 'Attached Washroom', code: 'washroom' },
    { name: 'Cupboard', code: 'cupboard' },
    { name: 'RO Water', code: 'ro-water' },
    { name: 'Laundry', code: 'laundry' }
  ];

  for (const fac of facilities) {
    await MasterFacility.findOneAndUpdate(
      { adminId, name: fac.name },
      { $setOnInsert: { ...fac, adminId } },
      { upsert: true, new: true }
    );
  }
}

export async function seedInitialData({ disconnectAfter = false } = {}) {
  const existingSA = await SuperAdmin.findOne({ email: env.superAdminEmail });
  let superAdmin = existingSA;

  if (!superAdmin) {
    const passwordHash = await bcrypt.hash(env.superAdminPassword, 10);
    superAdmin = await SuperAdmin.create({
      name: env.superAdminName,
      email: env.superAdminEmail,
      passwordHash
    });
  }

  const defaultPlans = [
    {
      name: '7-Day Free Trial',
      planType: 'FREE_TRIAL',
      durationInDays: 7,
      price: 0,
      description: 'Complimentary 7-day trial for new PG operators'
    },
    {
      name: 'Weekly Starter',
      planType: 'WEEKLY',
      durationInDays: 7,
      price: 299,
      description: '7-day flexible billing plan'
    },
    {
      name: 'Monthly Standard',
      planType: 'MONTHLY',
      durationInDays: 30,
      price: 999,
      description: '30-day multi-PG operational plan'
    },
    {
      name: 'Yearly Pro',
      planType: 'YEARLY',
      durationInDays: 365,
      price: 9999,
      description: 'Full-year unlimited PGs and rooms'
    }
  ];

  for (const plan of defaultPlans) {
    await SubscriptionPlan.findOneAndUpdate(
      { name: plan.name },
      { $setOnInsert: { ...plan, createdBy: superAdmin._id } },
      { upsert: true, new: true }
    );
  }

  // Migrate any legacy global room types / facilities to per-Admin ownership safely
  try {
    await MasterRoomType.collection.dropIndex('name_1');
  } catch {
    // Ignore if already migrated
  }
  try {
    await MasterFacility.collection.dropIndex('name_1');
  } catch {
    // Ignore if already migrated
  }

  const legacyRoomTypes = await MasterRoomType.find({ adminId: { $exists: false } }).lean();
  const legacyFacilities = await MasterFacility.find({ adminId: { $exists: false } }).lean();

  if (legacyRoomTypes.length > 0 || legacyFacilities.length > 0) {
    const admins = await Admin.find().select('_id').lean();
    for (const ad of admins) {
      const hasTypes = await MasterRoomType.exists({ adminId: ad._id });
      if (!hasTypes) {
        const rtIdMap = new Map();
        for (const rt of legacyRoomTypes) {
          const created = await MasterRoomType.create({
            adminId: ad._id,
            name: rt.name,
            defaultCapacity: rt.defaultCapacity,
            isActive: rt.isActive !== false
          });
          rtIdMap.set(String(rt._id), created._id);
        }

        const facIdMap = new Map();
        for (const fac of legacyFacilities) {
          const created = await MasterFacility.create({
            adminId: ad._id,
            name: fac.name,
            code: fac.code,
            isActive: fac.isActive !== false
          });
          facIdMap.set(String(fac._id), created._id);
        }

        const adminRooms = await Room.find({ adminId: ad._id });
        for (const rm of adminRooms) {
          let dirty = false;
          const mappedRt = rtIdMap.get(String(rm.roomTypeId));
          if (mappedRt) {
            rm.roomTypeId = mappedRt;
            dirty = true;
          }
          if (Array.isArray(rm.facilityIds) && rm.facilityIds.length > 0) {
            rm.facilityIds = rm.facilityIds.map((fid) => facIdMap.get(String(fid)) || fid);
            dirty = true;
          }
          if (dirty) await rm.save();
        }
      }
    }

    await MasterRoomType.deleteMany({ adminId: { $exists: false } });
    await MasterFacility.deleteMany({ adminId: { $exists: false } });
  }

  await MasterRoomType.syncIndexes();
  await MasterFacility.syncIndexes();

  if (disconnectAfter) {
    const mongoose = (await import('mongoose')).default;
    await mongoose.disconnect();
  }

  return superAdmin;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) {
  connectDB()
    .then(() => seedInitialData({ disconnectAfter: true }))
    .then(() => {
      console.log('Initial seed completed successfully');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
