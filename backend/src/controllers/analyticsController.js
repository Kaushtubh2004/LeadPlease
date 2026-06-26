import { Lead } from '../models/Lead.js';

const pct = (num, den) => (den > 0 ? Math.round((num / den) * 100) : 0);

// GET /api/analytics — totals + rates for the dashboard.
// Rates are computed against emails actually sent (matches the spec examples).
export async function getAnalytics(_req, res, next) {
  try {
    const [totalLeads, emailsSent, emailsOpened, linksClicked] = await Promise.all([
      Lead.countDocuments({}),
      Lead.countDocuments({ emailSent: true }),
      Lead.countDocuments({ opened: true }),
      Lead.countDocuments({ clicked: true }),
    ]);

    res.json({
      totalLeads,
      emailsSent,
      emailsOpened,
      linksClicked,
      openRate: pct(emailsOpened, emailsSent),
      clickRate: pct(linksClicked, emailsSent),
    });
  } catch (err) {
    next(err);
  }
}
