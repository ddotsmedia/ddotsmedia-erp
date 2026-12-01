const router = require('express').Router();
const auth = require('../middleware/auth');
const PDFDocument = require('pdfkit');

// PDFs are generated per request and streamed to the browser. Nothing is written to disk.

const money = n => `AED ${(Number(n) || 0).toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const safeName = s => String(s || 'document').replace(/[^A-Za-z0-9._-]/g, '_');

async function companyInfo(db) {
  const [s] = await db.$queryRawUnsafe(`SELECT * FROM CompanySettings WHERE id='main' LIMIT 1`).catch(() => [{}]);
  return s || {};
}

function sendPdf(res, filename, build) {
  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${safeName(filename)}.pdf"`);
  doc.pipe(res);
  build(doc);
  doc.end();
}

function drawHeader(doc, co, title, number, date) {
  doc.fontSize(16).font('Helvetica-Bold').text(co.companyName || 'Company', { align: 'left' });
  doc.fontSize(9).font('Helvetica');
  [co.address, co.phone, co.email, co.trn ? `TRN: ${co.trn}` : null].filter(Boolean).forEach(l => doc.text(l));
  doc.moveDown(0.5);
  doc.fontSize(20).font('Helvetica-Bold').fillColor('#0f766e').text(title, { align: 'right' });
  doc.fillColor('#000').fontSize(10).font('Helvetica').text(`No: ${number}`, { align: 'right' });
  if (date) doc.text(`Date: ${new Date(date).toLocaleDateString('en-AE')}`, { align: 'right' });
  doc.moveDown(1);
}

function drawTable(doc, rows) {
  const cols = [{ h: 'Description', x: 40, w: 250 }, { h: 'Qty', x: 300, w: 50, r: true },
    { h: 'Unit price', x: 355, w: 80, r: true }, { h: 'VAT', x: 440, w: 45, r: true }, { h: 'Total', x: 490, w: 65, r: true }];
  const y0 = doc.y;
  doc.font('Helvetica-Bold').fontSize(9);
  cols.forEach(c => doc.text(c.h, c.x, y0, { width: c.w, align: c.r ? 'right' : 'left' }));
  doc.moveTo(40, doc.y + 2).lineTo(555, doc.y + 2).stroke();
  doc.font('Helvetica').moveDown(0.6);
  rows.forEach(r => {
    const y = doc.y;
    const vals = [r.description || '', String(r.qty ?? ''), money(r.unitPrice), `${r.vatRate ?? 5}%`, money(r.total)];
    cols.forEach((c, i) => doc.text(vals[i], c.x, y, { width: c.w, align: c.r ? 'right' : 'left' }));
    doc.moveDown(0.4);
  });
  doc.moveDown(0.5);
}

function drawTotals(doc, lines) {
  lines.forEach(([label, value, bold]) => {
    doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(10);
    const y = doc.y;
    doc.text(label, 370, y, { width: 115, align: 'right' });
    doc.text(value, 490, y, { width: 65, align: 'right' });
  });
  doc.x = 40;
  doc.moveDown(1);
}

router.get('/invoice/:id', auth, async (req, res) => {
  try {
    const db = req.db;
    const [inv] = await db.$queryRawUnsafe(`SELECT * FROM Invoice WHERE id=?`, req.params.id);
    if (!inv) return res.status(404).json({ error: 'Invoice not found' });
    const items = await db.$queryRawUnsafe(`SELECT * FROM InvoiceItem WHERE invoiceId=?`, req.params.id);
    const [customer] = await db.$queryRawUnsafe(`SELECT * FROM Customer WHERE id=?`, inv.customerId).catch(() => [{}]);
    const co = await companyInfo(db);
    const paid = Number(inv.paid) || 0;
    sendPdf(res, `Invoice-${inv.number}`, doc => {
      drawHeader(doc, co, 'TAX INVOICE', inv.number, inv.date || inv.createdAt);
      doc.font('Helvetica-Bold').text('Bill to:').font('Helvetica');
      doc.text(customer?.name || '—');
      if (customer?.address) doc.text(customer.address);
      if (customer?.trn) doc.text(`TRN: ${customer.trn}`);
      if (inv.dueDate) doc.text(`Due: ${new Date(inv.dueDate).toLocaleDateString('en-AE')}`);
      doc.moveDown(1);
      drawTable(doc, items);
      drawTotals(doc, [
        ['Subtotal', money(inv.subtotal)], ['VAT', money(inv.vatAmount)],
        ['Total', money(inv.total), true], ['Paid', money(paid)],
        ['Balance due', money((Number(inv.total) || 0) - paid), true],
      ]);
      if (co.invoiceTerms) doc.fontSize(9).text(co.invoiceTerms);
      if (co.invoiceFooter) doc.fontSize(9).text(co.invoiceFooter);
    });
  } catch (e) { if (!res.headersSent) res.status(500).json({ error: e.message }); }
});

router.get('/quotation/:id', auth, async (req, res) => {
  try {
    const db = req.db;
    const [q] = await db.$queryRawUnsafe(
      `SELECT q.*, c.name AS customerName, c.address AS customerAddress FROM Quotation q LEFT JOIN Customer c ON q.customerId=c.id WHERE q.id=?`,
      req.params.id);
    if (!q) return res.status(404).json({ error: 'Quotation not found' });
    let items = [];
    try { items = JSON.parse(q.items || '[]'); } catch { items = []; }
    items = items.map(it => ({ ...it, total: it.total ?? (Number(it.qty) || 0) * (Number(it.unitPrice) || 0) }));
    const co = await companyInfo(db);
    sendPdf(res, `Quotation-${q.number}`, doc => {
      drawHeader(doc, co, 'QUOTATION', q.number, q.createdAt);
      doc.font('Helvetica-Bold').text('For:').font('Helvetica');
      doc.text(q.customerName || '—');
      if (q.customerAddress) doc.text(q.customerAddress);
      if (q.validUntil) doc.text(`Valid until: ${new Date(q.validUntil).toLocaleDateString('en-AE')}`);
      doc.moveDown(1);
      drawTable(doc, items);
      drawTotals(doc, [
        ['Subtotal', money(q.subtotal)], ['VAT', money(q.vatAmount)], ['Total', money(q.total), true],
      ]);
      if (q.terms) doc.fontSize(9).text(q.terms);
      if (q.notes) doc.fontSize(9).text(q.notes);
    });
  } catch (e) { if (!res.headersSent) res.status(500).json({ error: e.message }); }
});

module.exports = router;
