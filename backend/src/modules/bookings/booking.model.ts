import { model, Schema } from 'mongoose';

const bookingSchema = new Schema(
  {
    linkId: { type: Schema.Types.ObjectId, ref: 'BookingLink', required: true },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    visitorName: { type: String, required: true },
    visitorEmail: { type: String, required: true },
  },
  { timestamps: true },
);

// One booking per slot per link. The same time stays open on the host's other links.
bookingSchema.index({ linkId: 1, startAt: 1 }, { unique: true });

export const BookingModel = model('Booking', bookingSchema);
