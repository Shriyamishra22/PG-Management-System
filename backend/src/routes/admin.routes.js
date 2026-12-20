import { Router } from 'express';
import { verifyAdmin, requireActiveSubscription } from '../middlewares/auth.middleware.js';
import {
  loginAdmin,
  getProfile,
  updateProfile,
  getSubscriptionDetails,
  getDashboardSummary,
  getTodayReminders,
  getMasters,
  createRoomType,
  updateRoomType,
  createFacility,
  updateFacility,
  listPGs,
  createPG,
  updatePG,
  listRoomsByPG,
  addRoomsToPG,
  updateRoom,
  listTenants,
  getTenantDetails,
  streamTenantKycImage,
  assignRoomToTenant,
  createManualTenant,
  rejectApplication,
  vacateTenant,
  listInvoices,
  addInvoicePayment,
  listNotifications,
  markNotificationRead,
  markAllNotificationsRead
} from '../controllers/admin.controller.js';

const router = Router();

router.post('/auth/login', loginAdmin);

router.use(verifyAdmin);

// Always accessible to unblocked Admins so they can view profile/subscription when expired
router.get('/profile', getProfile);
router.patch('/profile', updateProfile);
router.get('/subscription', getSubscriptionDetails);

// Operational routes require active subscription
router.use(requireActiveSubscription);

router.get('/dashboard/summary', getDashboardSummary);
router.get('/today-reminders', getTodayReminders);

router.get('/masters', getMasters);
router.post('/masters/room-types', createRoomType);
router.patch('/masters/room-types/:id', updateRoomType);
router.post('/masters/facilities', createFacility);
router.patch('/masters/facilities/:id', updateFacility);

router.get('/pgs', listPGs);
router.post('/pgs', createPG);
router.patch('/pgs/:pgId', updatePG);

router.get('/pgs/:pgId/rooms', listRoomsByPG);
router.post('/pgs/:pgId/rooms', addRoomsToPG);
router.patch('/rooms/:roomId', updateRoom);

router.get('/tenants', listTenants);
router.post('/tenants/manual', createManualTenant);
router.get('/tenants/:tenantId', getTenantDetails);
router.get('/tenants/:tenantId/kyc/:side', streamTenantKycImage);
router.post('/tenants/:tenantId/assign', assignRoomToTenant);
router.post('/tenants/:tenantId/reject', rejectApplication);
router.post('/tenants/:tenantId/vacate', vacateTenant);

router.get('/invoices', listInvoices);
router.post('/invoices/:invoiceId/payments', addInvoicePayment);

router.get('/notifications', listNotifications);
router.patch('/notifications/read-all', markAllNotificationsRead);
router.patch('/notifications/:id/read', markNotificationRead);

export default router;
