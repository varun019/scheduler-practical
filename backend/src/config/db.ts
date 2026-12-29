import mongoose from 'mongoose';
import { AvailabilityModel } from '../modules/availability/availability.model.js';
import { BookingModel } from '../modules/bookings/booking.model.js';
import { BookingLinkModel } from '../modules/links/link.model.js';
import { UserModel } from '../modules/users/user.model.js';

export async function connectDatabase(uri: string): Promise<void> {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8_000 });

  // Wait for unique indexes before accepting bookings.
  await Promise.all([
    UserModel.init(),
    AvailabilityModel.init(),
    BookingLinkModel.init(),
    BookingModel.init(),
  ]);
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
