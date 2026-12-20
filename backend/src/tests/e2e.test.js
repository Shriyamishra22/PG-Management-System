import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { seedInitialData } from '../seeds/seedInitialData.js';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { runDailyRentReminders } from '../jobs/cronJobs.js';

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/pg_management_e2e_test';
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

async function api(baseUrl, pathStr, { method = 'GET', token, body, formData } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !formData) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${pathStr}`, {
    method,
    headers,
    body: formData || (body ? JSON.stringify(body) : undefined)
  });
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.arrayBuffer();
  return { status: res.status, data };
}

async function runTests() {
  await mongoose.connect(TEST_MONGO_URI);
  await mongoose.connection.dropDatabase();
  await seedInitialData();

  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;

  const createdFiles = [];

  try {
    // 1. Super Admin login
    const saLogin = await api(baseUrl, '/super-admin/auth/login', {
      method: 'POST',
      body: { email: env.superAdminEmail, password: env.superAdminPassword }
    });
    assert.equal(saLogin.status, 200);
    const saToken = saLogin.data.token;

    // 2. Super Admin fetches plans & masters, creates a custom plan
    const plansRes = await api(baseUrl, '/super-admin/plans', { token: saToken });
    assert.equal(plansRes.status, 200);
    assert.ok(plansRes.data.plans.length >= 4);

    const customPlanRes = await api(baseUrl, '/super-admin/plans', {
      method: 'POST',
      token: saToken,
      body: { name: '15-Day Custom', planType: 'CUSTOM', durationInDays: 15, price: 499 }
    });
    assert.equal(customPlanRes.status, 201);
    const planId = customPlanRes.data.plan._id;

    // 3. Super Admin creates Admin
    const createAdminRes = await api(baseUrl, '/super-admin/admins', {
      method: 'POST',
      token: saToken,
      body: {
        name: 'Ramesh Verma',
        mobileNumber: '9876543210',
        email: 'ramesh@pgowner.com',
        password: 'Password@123',
        planId
      }
    });
    assert.equal(createAdminRes.status, 201);
    const adminId = createAdminRes.data.admin._id;

    // 4. Super Admin blocks and unblocks Admin
    const blockRes = await api(baseUrl, `/super-admin/admins/${adminId}/block`, {
      method: 'PATCH',
      token: saToken,
      body: { isBlocked: true, blockReason: 'Verification pending' }
    });
    assert.equal(blockRes.status, 200);

    const blockedLogin = await api(baseUrl, '/admin/auth/login', {
      method: 'POST',
      body: { mobileNumber: '9876543210', password: 'Password@123' }
    });
    assert.equal(blockedLogin.status, 403);
    assert.equal(blockedLogin.data.code, 'ACCOUNT_BLOCKED');

    await api(baseUrl, `/super-admin/admins/${adminId}/block`, {
      method: 'PATCH',
      token: saToken,
      body: { isBlocked: false }
    });

    // 5. Verify Subscription Expiry enforcement (402) & Renewal
    await Admin.updateOne({ _id: adminId }, { $set: { subscriptionEndDate: new Date(Date.now() - 86400000) } });
    const adminLoginExpired = await api(baseUrl, '/admin/auth/login', {
      method: 'POST',
      body: { mobileNumber: '9876543210', password: 'Password@123' }
    });
    assert.equal(adminLoginExpired.status, 200);
    assert.equal(adminLoginExpired.data.admin.subscriptionStatus, 'EXPIRED');

    const expiredGuardRes = await api(baseUrl, '/admin/pgs', { token: adminLoginExpired.data.token });
    assert.equal(expiredGuardRes.status, 402);
    assert.equal(expiredGuardRes.data.code, 'SUBSCRIPTION_EXPIRED');

    const renewRes = await api(baseUrl, `/super-admin/admins/${adminId}/renew`, {
      method: 'POST',
      token: saToken,
      body: { planId }
    });
    assert.equal(renewRes.status, 200);

    // 6. Admin login (mobileNumber + password) & setup multiple PGs + Rooms
    const adminLogin = await api(baseUrl, '/admin/auth/login', {
      method: 'POST',
      body: { mobileNumber: '9876543210', password: 'Password@123' }
    });
    assert.equal(adminLogin.status, 200);
    const adminToken = adminLogin.data.token;

    const mastersRes = await api(baseUrl, '/admin/masters', { token: adminToken });
    assert.equal(mastersRes.status, 200);

    // Admin creates their own custom Room Type & Facility
    const customRtRes = await api(baseUrl, '/admin/masters/room-types', {
      method: 'POST',
      token: adminToken,
      body: { name: 'Studio Deluxe', defaultCapacity: 1 }
    });
    assert.equal(customRtRes.status, 201);

    const customFacRes = await api(baseUrl, '/admin/masters/facilities', {
      method: 'POST',
      token: adminToken,
      body: { name: 'Balcony' }
    });
    assert.equal(customFacRes.status, 201);

    const singleType = mastersRes.data.roomTypes.find((r) => r.name === 'Single Room');
    const acFac = mastersRes.data.facilities.find((f) => f.name === 'AC');

    const pg1 = await api(baseUrl, '/admin/pgs', {
      method: 'POST',
      token: adminToken,
      body: { name: 'Sector C PG', address: 'Plot 42, Sector C', city: 'Noida' }
    });
    assert.equal(pg1.status, 201);
    assert.equal(pg1.data.pg.slug, 'sector-c-pg');

    const pg2 = await api(baseUrl, '/admin/pgs', {
      method: 'POST',
      token: adminToken,
      body: { name: 'Sector N PG', address: 'Block B-10, Sector N', city: 'Noida' }
    });
    assert.equal(pg2.status, 201);

    const addRoomsRes = await api(baseUrl, `/admin/pgs/${pg1.data.pg._id}/rooms`, {
      method: 'POST',
      token: adminToken,
      body: {
        bulkCount: 3,
        startingNumber: 101,
        roomTypeId: singleType._id,
        facilityIds: [acFac._id],
        capacity: 1,
        baseRent: 3500,
        foodAddonRent: 1500
      }
    });
    assert.equal(addRoomsRes.status, 201);
    assert.equal(addRoomsRes.data.rooms.length, 3);
    const room101 = addRoomsRes.data.rooms[0];

    // 7. Public Form view + submission (no auth)
    const pubPg = await api(baseUrl, '/public/pg/sector-c-pg');
    assert.equal(pubPg.status, 200);
    assert.equal(pubPg.data.pg.name, 'Sector C PG');

    const fd = new FormData();
    fd.append('fullName', 'Aman Sharma');
    fd.append('mobileNumber', '9988776655');
    fd.append('fatherName', 'Rajesh Sharma');
    fd.append('fatherMobileNumber', '9988776600');
    fd.append('aadhaarFront', new Blob([TINY_PNG], { type: 'image/png' }), 'front.png');
    fd.append('aadhaarBack', new Blob([TINY_PNG], { type: 'image/png' }), 'back.png');

    const submitPub = await api(baseUrl, '/public/pg/sector-c-pg/apply', {
      method: 'POST',
      formData: fd
    });
    assert.equal(submitPub.status, 201);
    const tenantId = submitPub.data.applicationId;

    // Check notification created for Admin
    const notifRes = await api(baseUrl, '/admin/notifications', { token: adminToken });
    assert.equal(notifRes.status, 200);
    assert.equal(notifRes.data.notifications[0].type, 'NEW_FORM_SUBMISSION');

    // Check KYC image streaming works for Admin
    const tenantDetail = await api(baseUrl, `/admin/tenants/${tenantId}`, { token: adminToken });
    assert.equal(tenantDetail.status, 200);
    createdFiles.push(tenantDetail.data.tenant.aadhaarFrontFile, tenantDetail.data.tenant.aadhaarBackFile);

    const kycFrontRes = await api(baseUrl, `/admin/tenants/${tenantId}/kyc/front`, { token: adminToken });
    assert.equal(kycFrontRes.status, 200);

    // 8. Admin assigns room with ROOM_WITH_FOOD (5000), pays 2000, sets nextPaymentDate = +3 days
    const threeDaysFromNow = new Date(Date.now() + 3 * 86400000).toISOString();
    const assignRes = await api(baseUrl, `/admin/tenants/${tenantId}/assign`, {
      method: 'POST',
      token: adminToken,
      body: {
        roomId: room101._id,
        packageType: 'ROOM_WITH_FOOD',
        monthlyRent: 5000,
        paidAmount: 2000,
        paymentMode: 'UPI',
        nextPaymentDate: threeDaysFromNow
      }
    });
    assert.equal(assignRes.status, 200);
    assert.equal(assignRes.data.room.occupiedBeds, 1);
    assert.equal(assignRes.data.invoice.status, 'PARTIAL');
    assert.equal(assignRes.data.invoice.dueAmount, 3000);
    const invoiceId = assignRes.data.invoice._id;

    // 9. Run Cron Reminder -> should trigger RENT_UPCOMING (T-3) once without duplicate
    const sent1 = await runDailyRentReminders();
    assert.equal(sent1, 1);
    const sent2 = await runDailyRentReminders();
    assert.equal(sent2, 0);

    // 9b. Verify dashboard 7d/month/year ranges & today-reminders endpoint
    const dash7d = await api(baseUrl, '/admin/dashboard/summary?range=7d', { token: adminToken });
    assert.equal(dash7d.status, 200);
    assert.equal(dash7d.data.chartSeries.length, 7);
    assert.equal(dash7d.data.stats.thisMonthCollected, 2000);
    assert.equal(dash7d.data.stats.vacantRoomsCount, 2);

    const dashYear = await api(baseUrl, '/admin/dashboard/summary?range=year', { token: adminToken });
    assert.equal(dashYear.status, 200);
    assert.equal(dashYear.data.chartSeries.length, 12);

    const remindersRes = await api(baseUrl, '/admin/today-reminders', { token: adminToken });
    assert.equal(remindersRes.status, 200);
    assert.equal(remindersRes.data.upcoming.length, 1);

    // 10. Pay remaining 3000 -> invoice becomes PAID
    const payRes = await api(baseUrl, `/admin/invoices/${invoiceId}/payments`, {
      method: 'POST',
      token: adminToken,
      body: { amount: 3000, paymentMode: 'CASH', notes: 'Balance cleared' }
    });
    assert.equal(payRes.status, 200);
    assert.equal(payRes.data.invoice.status, 'PAID');
    assert.equal(payRes.data.invoice.dueAmount, 0);

    // 11. Vacate tenant -> bed freed
    const vacateRes = await api(baseUrl, `/admin/tenants/${tenantId}/vacate`, {
      method: 'POST',
      token: adminToken
    });
    assert.equal(vacateRes.status, 200);
    assert.equal(vacateRes.data.tenant.status, 'VACATED');

    const roomsAfterVacate = await api(baseUrl, `/admin/pgs/${pg1.data.pg._id}/rooms`, {
      token: adminToken
    });
    assert.equal(roomsAfterVacate.data.rooms[0].occupiedBeds, 0);

    console.log('ALL E2E BACKEND TESTS PASSED SUCCESSFULLY');
  } finally {
    const uploadDir = path.resolve(process.cwd(), env.uploadDir);
    for (const f of createdFiles) {
      const p = path.join(uploadDir, f);
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    server.close();
  }
}

runTests().catch((err) => {
  console.error('E2E TEST FAILED:', err);
  process.exit(1);
});
