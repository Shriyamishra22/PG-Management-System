import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { SuperAdmin } from '../models/SuperAdmin.js';
import { Admin } from '../models/Admin.js';

export function signToken(payload) {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

export async function verifySuperAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    const decoded = jwt.verify(token, env.jwtSecret);
    if (decoded.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ message: 'Super Admin access required' });
    }
    const superAdmin = await SuperAdmin.findById(decoded.id);
    if (!superAdmin || !superAdmin.isActive) {
      return res.status(401).json({ message: 'Super Admin account inactive' });
    }
    req.superAdmin = superAdmin;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export async function verifyAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    const decoded = jwt.verify(token, env.jwtSecret);
    if (decoded.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    const admin = await Admin.findById(decoded.id).populate('currentPlanId');
    if (!admin) {
      return res.status(401).json({ message: 'Admin account not found' });
    }
    if (admin.isBlocked) {
      return res.status(403).json({
        code: 'ACCOUNT_BLOCKED',
        message: admin.blockReason || 'Your account has been blocked by the platform operator'
      });
    }
    req.admin = admin;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export async function requireActiveSubscription(req, res, next) {
  const admin = req.admin;
  if (!admin) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  const now = new Date();
  if (new Date(admin.subscriptionEndDate) < now) {
    if (admin.subscriptionStatus !== 'EXPIRED') {
      admin.subscriptionStatus = 'EXPIRED';
      await admin.save();
    }
    return res.status(402).json({
      code: 'SUBSCRIPTION_EXPIRED',
      message: 'Your subscription has expired. Renew your plan to continue managing PGs.',
      subscriptionEndDate: admin.subscriptionEndDate
    });
  }
  return next();
}
