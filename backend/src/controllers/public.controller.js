import { PGProperty } from '../models/PGProperty.js';
import { Admin } from '../models/Admin.js';
import { Tenant } from '../models/Tenant.js';
import { asyncHandler } from '../middlewares/errorHandler.js';
import { createNotification } from '../services/notificationService.js';

export const getPublicPGBySlug = asyncHandler(async (req, res) => {
  const pg = await PGProperty.findOne({
    slug: String(req.params.slug).toLowerCase(),
    isActive: true
  }).lean();

  if (!pg) {
    return res.status(404).json({ message: 'PG property not found or no longer accepting forms' });
  }

  const admin = await Admin.findById(pg.adminId).select('isBlocked subscriptionEndDate').lean();
  if (!admin || admin.isBlocked || new Date(admin.subscriptionEndDate) < new Date()) {
    return res.status(403).json({ message: 'This PG form is temporarily unavailable' });
  }

  return res.json({
    pg: {
      id: pg._id,
      name: pg.name,
      slug: pg.slug,
      address: pg.address,
      city: pg.city,
      contactPhone: pg.contactPhone
    }
  });
});

export const submitPublicApplication = asyncHandler(async (req, res) => {
  const pg = await PGProperty.findOne({
    slug: String(req.params.slug).toLowerCase(),
    isActive: true
  }).lean();

  if (!pg) {
    return res.status(404).json({ message: 'PG property not found' });
  }

  const admin = await Admin.findById(pg.adminId).select('isBlocked subscriptionEndDate').lean();
  if (!admin || admin.isBlocked || new Date(admin.subscriptionEndDate) < new Date()) {
    return res.status(403).json({ message: 'This PG form is temporarily unavailable' });
  }

  const { fullName, mobileNumber, fatherName, fatherMobileNumber, address } = req.body;
  const frontFile = req.files?.aadhaarFront?.[0];
  const backFile = req.files?.aadhaarBack?.[0];

  if (!fullName || !mobileNumber || !fatherName || !fatherMobileNumber || !address) {
    return res.status(400).json({
      message: 'Student name, mobile number, father name, father mobile number, and permanent address are required'
    });
  }

  if (mobileNumber.trim() === fatherMobileNumber.trim()) {
    return res.status(400).json({
      message: 'Student mobile number and Father mobile number cannot be the same'
    });
  }

  const existing = await Tenant.findOne({
    pgId: pg._id,
    mobileNumber: mobileNumber.trim()
  }).lean();
  if (existing) {
    return res.status(409).json({
      message: 'An application with this mobile number has already been submitted'
    });
  }

  if (!frontFile || !backFile) {
    return res.status(400).json({
      message: 'Both Aadhaar front and back photos are required'
    });
  }

  const tenant = await Tenant.create({
    adminId: pg.adminId,
    pgId: pg._id,
    fullName: fullName.trim(),
    mobileNumber: mobileNumber.trim(),
    fatherName: fatherName.trim(),
    fatherMobileNumber: fatherMobileNumber.trim(),
    address: address.trim(),
    aadhaarFrontFile: frontFile.filename,
    aadhaarBackFile: backFile.filename,
    status: 'PENDING'
  });

  await createNotification({
    adminId: pg.adminId,
    pgId: pg._id,
    tenantId: tenant._id,
    type: 'NEW_FORM_SUBMISSION',
    title: `New application on ${pg.name}`,
    message: `${tenant.fullName} (${tenant.mobileNumber}) submitted KYC details via /apply/${pg.slug}.`
  });

  return res.status(201).json({
    message: 'Application submitted successfully. The PG manager will review your details and assign a room.',
    applicationId: tenant._id
  });
});
