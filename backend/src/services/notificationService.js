import { Notification } from '../models/Notification.js';
import { emitAdminNotification } from '../config/socket.js';

export async function createNotification({
  adminId,
  pgId = null,
  tenantId = null,
  invoiceId = null,
  type,
  title,
  message,
  triggerKey = undefined
}) {
  if (triggerKey) {
    const exists = await Notification.findOne({ triggerKey }).lean();
    if (exists) return null;
  }

  try {
    const doc = await Notification.create({
      adminId,
      pgId,
      tenantId,
      invoiceId,
      type,
      title,
      message,
      triggerKey
    });
    emitAdminNotification(adminId, doc.toObject());
    return doc;
  } catch (err) {
    if (err.code === 11000 && triggerKey) {
      return null;
    }
    throw err;
  }
}
