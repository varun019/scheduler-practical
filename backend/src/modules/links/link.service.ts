import { randomBytes } from 'node:crypto';
import type { Types } from 'mongoose';
import { notFound } from '../../utils/app-error.js';
import { UserModel } from '../users/user.model.js';
import { BookingLinkModel } from './link.model.js';

const SLUG_PATTERN = /^[A-Za-z0-9_-]{12}$/;

export async function createLink(userId: string): Promise<{ slug: string }> {
  const slug = randomBytes(9).toString('base64url');
  await BookingLinkModel.create({ userId, slug });
  return { slug };
}

export interface ResolvedLink {
  linkId: Types.ObjectId;
  hostId: Types.ObjectId;
  hostName: string;
  timezone: string;
}

export async function resolveLink(slug: string): Promise<ResolvedLink> {
  const link = SLUG_PATTERN.test(slug) ? await BookingLinkModel.findOne({ slug }).lean() : null;
  const host = link && (await UserModel.findById(link.userId).lean());
  if (!link || !host) throw notFound('This booking link does not exist.');
  return { linkId: link._id, hostId: host._id, hostName: host.name, timezone: host.timezone };
}

export async function linkExists(slug: string): Promise<boolean> {
  return SLUG_PATTERN.test(slug) && (await BookingLinkModel.exists({ slug })) !== null;
}
