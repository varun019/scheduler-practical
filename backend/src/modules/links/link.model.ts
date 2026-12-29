import { model, Schema } from 'mongoose';

const bookingLinkSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    slug: { type: String, required: true, unique: true },
  },
  { timestamps: true },
);

export const BookingLinkModel = model('BookingLink', bookingLinkSchema);
