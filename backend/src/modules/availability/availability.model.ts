import { model, Schema } from 'mongoose';

const rangeSchema = new Schema({
  startMinute: { type: Number, required: true },
  endMinute: { type: Number, required: true },
});

// Keeping a day in one document makes the overlap check and insert atomic.
const availabilitySchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    /** Calendar date in the host's timezone, "YYYY-MM-DD" */
    date: { type: String, required: true },
    ranges: { type: [rangeSchema], default: [] },
  },
  { timestamps: true },
);

availabilitySchema.index({ userId: 1, date: 1 }, { unique: true });

export const AvailabilityModel = model('Availability', availabilitySchema);
