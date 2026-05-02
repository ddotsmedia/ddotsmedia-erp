const router = require('express').Router();
const auth = require('../middleware/auth');

// ── Email sending (SMTP or log to console if not configured) ──────────────────
async function sendEmail({ to, subject, html, settings }) {
  try {
    const nodemailer = require('nodemailer');
    const transporter = nodemailer.createTransport({
      host: settings.smtpHost || process.env.SMTP_HOST,
      port: parseInt(settings.smtpPort || process.env.SMTP_PORT || '587'),
      secure: (settings.smtpPort || process.env.SMTP_PORT) === '465',
      auth: {
        user: settings.smtpUser || process.env.SMTP_USER,
        pass: settings.smtpPass || process.env.SMTP_PASS,
      },
    });
    await transporter.sendMail({
      from: `"${settings.companyName || 'DdotsMedia ERP'}" <${settings.smtpUser || process.env.SMTP_USER}>`,
      to, subject, html,
    });
    return { ok: true };
  } catch(e) {
    console.log(`[EMAIL] Would send to ${to}: ${subject} — ${e.message}`);
    return { ok: false, error: e.message, note: 'Configure SMTP in Settings to enable real email sending' };
  }
}

// ── Send invoice by email ──────────────────────────────────────────────────────
router.post('/invoice/:id', auth, async (req, res) => {
  try {
    const db = req.db;
    const [inv] = await db.$queryRawUnsafe(`SELECT i.*, c.name as customerName, c.email as customerEmail FROM Invoice i LEFT JOIN Customer c ON i.customerId=c.id WHERE i.id=?`, req.params.id);
    if (!inv) return res.status(404).json({ error: 'Invoice not found' });

    const items = await db.$queryRawUnsafe(`SELECT * FROM InvoiceItem WHERE invoiceId=?`, inv.id);
    const [settings] = await db.$queryRawUnsafe(`SELECT * FROM CompanySettings WHERE id='main' LIMIT 1`).catch(()=>[{}]);
    const toEmail = req.body.email || inv.customerEmail;
    if (!toEmail) return res.status(400).json({ error: 'No email address — please provide one' });

    const aed = n => `AED ${(n||0).toLocaleString('en-AE', { minimumFractionDigits: 2 })}`;
    const rows = items.map(it => `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9">${it.description}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;text-align:right">${it.qty}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;text-align:right">${aed(it.unitPrice)}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;text-align:right">${it.vatRate}%</td>
        <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;text-align:right;font-weight:600">${aed(it.total)}</td>
      </tr>`).join('');

    const html = `
<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;background:#f0f2f5;margin:0;padding:20px">
<div style="max-width:650px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08)">
  <div style="background:#14B8A6;padding:28px 32px">
    <div style="color:#fff;font-size:22px;font-weight:800">${settings?.companyName || 'DdotsMedia ERP'}</div>
    <div style="color:rgba(255,255,255,.8);font-size:13px;margin-top:4px">${settings?.address || ''}</div>
  </div>
  <div style="padding:28px 32px">
    <div style="display:flex;justify-content:space-between;margin-bottom:24px">
      <div><div style="font-size:24px;font-weight:800;color:#1e293b">INVOICE</div>
        <div style="color:#14B8A6;font-weight:700;font-size:15px">${inv.number}</div></div>
      <div style="text-align:right;font-size:13px;color:#64748b">
        <div>Date: ${inv.date ? new Date(inv.date).toLocaleDateString('en-AE') : ''}</div>
        <div>Due: ${inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('en-AE') : '—'}</div>
      </div>
    </div>
    <div style="background:#f8fafc;border-radius:8px;padding:14px 16px;margin-bottom:20px">
      <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;margin-bottom:4px">Bill To</div>
      <div style="font-weight:700">${inv.customerName}</div>
    </div>
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px">
      <thead><tr style="background:#1e293b;color:#fff">
        <th style="padding:10px 12px;text-align:left;font-size:12px">Description</th>
        <th style="padding:10px 12px;text-align:right;font-size:12px">Qty</th>
        <th style="padding:10px 12px;text-align:right;font-size:12px">Unit Price</th>
        <th style="padding:10px 12px;text-align:right;font-size:12px">VAT</th>
        <th style="padding:10px 12px;text-align:right;font-size:12px">Total</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div style="display:flex;justify-content:flex-end">
      <div style="width:260px">
        <div style="display:flex;justify-content:space-between;padding:6px 0;font-size:13px;border-bottom:1px solid #f1f5f9">
          <span style="color:#64748b">Subtotal</span><span>${aed(inv.subtotal)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;padding:6px 0;font-size:13px;border-bottom:1px solid #f1f5f9">
          <span style="color:#64748b">VAT (5%)</span><span>${aed(inv.vatAmount)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;padding:10px 0;font-weight:800;font-size:16px">
          <span>Total</span><span style="color:#14B8A6">${aed(inv.total)}</span>
        </div>
        ${(inv.total-inv.paid)>0 ? `<div style="display:flex;justify-content:space-between;padding:6px 0;font-size:14px;font-weight:700;color:#dc2626">
          <span>Balance Due</span><span>${aed(inv.total-inv.paid)}</span>
        </div>` : '<div style="color:#16a34a;font-weight:700;padding:6px 0">FULLY PAID</div>'}
      </div>
    </div>
    ${settings?.invoiceTerms ? `<div style="margin-top:20px;padding:12px;background:#f8fafc;border-radius:8px;font-size:12px;color:#64748b"><strong>Terms:</strong> ${settings.invoiceTerms}</div>` : ''}
    ${settings?.invoiceFooter ? `<div style="margin-top:12px;text-align:center;font-size:12px;color:#94a3b8">${settings.invoiceFooter}</div>` : ''}
  </div>
</div>
</body></html>`;

    const result = await sendEmail({ to: toEmail, subject: `Invoice ${inv.number} from ${settings?.companyName || 'DdotsMedia ERP'}`, html, settings: settings||{} });

    // Log sent
    await db.$executeRawUnsafe(`UPDATE Invoice SET status=CASE WHEN status='draft' THEN 'sent' ELSE status END WHERE id=?`, inv.id).catch(()=>{});

    res.json({ ...result, to: toEmail });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ── Send quotation by email ────────────────────────────────────────────────────
router.post('/quotation/:id', auth, async (req, res) => {
  try {
    const db = req.db;
    const [quot] = await db.$queryRawUnsafe(`SELECT q.*, c.name as customerName, c.email as customerEmail FROM Quotation q LEFT JOIN Customer c ON q.customerId=c.id WHERE q.id=?`, req.params.id).catch(()=>[null]);
    if (!quot) return res.status(404).json({ error: 'Quotation not found' });
    const [settings] = await db.$queryRawUnsafe(`SELECT * FROM CompanySettings WHERE id='main' LIMIT 1`).catch(()=>[{}]);
    const toEmail = req.body.email || quot.customerEmail;
    if (!toEmail) return res.status(400).json({ error: 'No email address' });
    const html = `<div style="font-family:Arial,sans-serif;padding:20px"><h2>Quotation ${quot.number}</h2><p>Dear ${quot.customerName},</p><p>Please find your quotation attached. Total: AED ${(quot.total||0).toFixed(2)}</p><p>Valid until: ${quot.validUntil || '30 days'}</p><p>Best regards,<br>${settings?.companyName || 'DdotsMedia ERP'}</p></div>`;
    const result = await sendEmail({ to: toEmail, subject: `Quotation ${quot.number}`, html, settings: settings||{} });
    res.json({ ...result, to: toEmail });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
module.exports.sendEmail = sendEmail;
