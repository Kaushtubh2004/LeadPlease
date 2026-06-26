import nodemailer from 'nodemailer';

let transporter = null;

// Lazily build a single reusable SMTP transport from env vars.
// Works with Gmail, Mailtrap, Brevo, Resend SMTP, etc. — just change the four values.
function getTransporter() {
  if (transporter) return transporter;

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error('SMTP is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS in backend/.env');
  }

  const port = Number(SMTP_PORT) || 587;
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465, // 465 => implicit TLS; 587 => STARTTLS
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return transporter;
}

function escapeHtml(s = '') {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Build the personalized HTML email. It contains the two tracking mechanisms:
 *   1. Open pixel  -> GET {baseUrl}/api/track/open/{id}.gif   (logs an open, returns the 1x1 GIF)
 *   2. Click link  -> GET {baseUrl}/api/track/click/{id}       (logs a click, then 302-redirects)
 * baseUrl MUST be the public URL of this backend so mail clients can reach it.
 */
function buildHtml({ lead, baseUrl }) {
  const openPixel = `${baseUrl}/api/track/open/${lead._id}.gif`;
  const clickUrl = `${baseUrl}/api/track/click/${lead._id}`;
  const name = escapeHtml(lead.fullName);
  const requirement = escapeHtml(lead.requirement);

  return `<!doctype html>
<html>
  <body style="margin:0;background:#f4f4f7;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
    <div style="max-width:560px;margin:0 auto;padding:32px;">
      <div style="background:#ffffff;border-radius:14px;padding:32px;border:1px solid #ececf3;">
        <p style="font-size:16px;margin:0 0 16px;">Hi ${name},</p>
        <p style="font-size:15px;line-height:1.6;margin:0 0 16px;">Thank you for reaching out.</p>
        <p style="font-size:15px;line-height:1.6;margin:0 0 24px;">
          We received your requirement: <strong>&ldquo;${requirement}&rdquo;</strong>
        </p>
        <a href="${clickUrl}"
           style="display:inline-block;background:#f59e0b;color:#13112e;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:10px;font-size:15px;">
          Learn more
        </a>
        <p style="font-size:14px;color:#6b7280;margin:28px 0 0;">Regards,<br/>Team</p>
      </div>
      <p style="font-size:11px;color:#9ca3af;text-align:center;margin-top:18px;">
        You received this because you submitted a request on our site.
      </p>
    </div>
    <img src="${openPixel}" alt="" width="1" height="1" style="display:block;border:0;width:1px;height:1px;" />
  </body>
</html>`;
}

export async function sendLeadEmail({ lead, baseUrl }) {
  const tx = getTransporter();
  const from = process.env.MAIL_FROM || process.env.SMTP_USER;
  const firstName = lead.fullName.split(' ')[0];

  return tx.sendMail({
    from: `"Team" <${from}>`,
    to: lead.email,
    subject: `Thanks ${firstName} — we got your request`,
    html: buildHtml({ lead, baseUrl }),
    text:
      `Hi ${lead.fullName},\n\n` +
      `Thank you for reaching out. We received your requirement: "${lead.requirement}".\n\n` +
      `Learn more: ${baseUrl}/api/track/click/${lead._id}\n\n` +
      `Regards,\nTeam`,
  });
}
