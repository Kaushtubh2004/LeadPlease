import { Lead } from '../models/Lead.js';
import { classifyLead } from '../services/aiClassifier.js';
import { sendLeadEmail } from '../services/emailService.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/leads — capture a lead, classify it, store it, send the email.
export async function createLead(req, res, next) {
  try {
    const { fullName, email, phone, company, requirement } = req.body || {};

    // ---- Validate ----
    const errors = [];
    if (!fullName?.trim()) errors.push('Full name is required.');
    if (!email || !EMAIL_RE.test(email)) errors.push('A valid email is required.');
    if (!phone?.trim()) errors.push('Phone number is required.');
    if (!requirement?.trim()) errors.push('Requirement is required.');
    if (errors.length) return res.status(400).json({ errors });

    // ---- AI classification (bonus) ----
    const { category, priority } = await classifyLead(requirement);

    // ---- Persist (user data + classification) ----
    const lead = await Lead.create({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      company: (company || '').trim(),
      requirement: requirement.trim(),
      category,
      priority,
    });

    // ---- Automated email. A send failure must NOT lose the lead. ----
    const baseUrl = (process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`).replace(/\/$/, '');
    try {
      const info = await sendLeadEmail({ lead, baseUrl });
      lead.emailSent = true;
      lead.emailSentAt = new Date();
      lead.emailMessageId = info?.messageId;
      await lead.save();
    } catch (mailErr) {
      console.error('Email send failed:', mailErr.message);
      lead.emailError = mailErr.message;
      await lead.save();
    }

    return res.status(201).json({
      lead: {
        id: lead._id,
        fullName: lead.fullName,
        email: lead.email,
        category: lead.category,
        priority: lead.priority,
        emailSent: lead.emailSent,
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/leads — list all leads, newest first (powers the dashboard table).
export async function listLeads(_req, res, next) {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 }).lean();
    res.json({ leads });
  } catch (err) {
    next(err);
  }
}
