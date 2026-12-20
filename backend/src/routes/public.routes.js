import { Router } from 'express';
import { uploadKycImages } from '../middlewares/upload.middleware.js';
import { getPublicPGBySlug, submitPublicApplication } from '../controllers/public.controller.js';

const router = Router();

router.get('/pg/:slug', getPublicPGBySlug);
router.post(
  '/pg/:slug/apply',
  uploadKycImages.fields([
    { name: 'aadhaarFront', maxCount: 1 },
    { name: 'aadhaarBack', maxCount: 1 }
  ]),
  submitPublicApplication
);

export default router;
