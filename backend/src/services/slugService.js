import crypto from 'crypto';
import { PGProperty } from '../models/PGProperty.js';

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function generateUniquePgSlug(name, customSlug = '') {
  const base = slugify(customSlug || name) || 'pg-property';
  let candidate = base;
  let existing = await PGProperty.exists({ slug: candidate });
  let counter = 1;

  while (existing && counter <= 5) {
    candidate = `${base}-${counter}`;
    existing = await PGProperty.exists({ slug: candidate });
    counter += 1;
  }

  if (existing) {
    candidate = `${base}-${crypto.randomBytes(2).toString('hex')}`;
  }

  return candidate;
}
