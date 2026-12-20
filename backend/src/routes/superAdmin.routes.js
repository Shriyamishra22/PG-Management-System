import { Router } from 'express';
import { verifySuperAdmin } from '../middlewares/auth.middleware.js';
import {
  loginSuperAdmin,
  getDashboardStats,
  listPlans,
  createPlan,
  updatePlan,
  listAdmins,
  createAdmin,
  toggleBlockAdmin,
  renewAdminSubscription
} from '../controllers/superAdmin.controller.js';

const router = Router();

router.post('/auth/login', loginSuperAdmin);

router.use(verifySuperAdmin);

router.get('/dashboard/stats', getDashboardStats);

router.get('/plans', listPlans);
router.post('/plans', createPlan);
router.patch('/plans/:id', updatePlan);

router.get('/admins', listAdmins);
router.post('/admins', createAdmin);
router.patch('/admins/:id/block', toggleBlockAdmin);
router.post('/admins/:id/renew', renewAdminSubscription);

export default router;
