import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema(
  {
    // ---- User-submitted data (the form) ----
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    company: { type: String, trim: true, default: '' }, // optional
    requirement: { type: String, required: true, trim: true },

    // ---- AI classification (bonus) ----
    category: { type: String, default: 'General Inquiry' },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },

    // ---- Email lifecycle ----
    emailSent: { type: Boolean, default: false },
    emailSentAt: { type: Date },
    emailMessageId: { type: String },
    emailError: { type: String },

    // ---- Open tracking (pixel) ----
    opened: { type: Boolean, default: false },
    openCount: { type: Number, default: 0 },
    firstOpenedAt: { type: Date },
    lastOpenedAt: { type: Date },

    // ---- Click tracking (redirect) ----
    clicked: { type: Boolean, default: false },
    clickCount: { type: Number, default: 0 },
    firstClickedAt: { type: Date },
    lastClickedAt: { type: Date },
  },
  // timestamps gives us createdAt (== "Submission Time" from the spec) and updatedAt for free.
  { timestamps: true }
);

export const Lead = mongoose.model('Lead', leadSchema);
