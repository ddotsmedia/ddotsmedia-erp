const router = require('express').Router();
const auth = require('../middleware/auth');
const prisma = require('../services/db');

// Central AI proxy — calls Anthropic API from backend
async function callClaude(systemPrompt, userMessage) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY || '',
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }]
    })
  });
  if (!response.ok) throw new Error('AI service unavailable');
  const data = await response.json();
  return data.content[0].text;
}

// ── AI Invoice Summary ────────────────────────────────────────────────────────
router.post('/invoice-summary', auth, async (req, res) => {
  try {
    const { invoiceId } = req.body;
    const inv = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { customer: true, items: true }
    });
    const prompt = `Summarize this UAE invoice briefly for the business owner. Invoice ${inv.number} for ${inv.customer.name}. Total AED ${inv.total.toFixed(2)}, VAT AED ${inv.vatAmount.toFixed(2)}, Status: ${inv.status}. Items: ${inv.items.map(i => `${i.description} x${i.qty}`).join(', ')}. Give a 2-3 sentence summary with payment advice if overdue.`;
    const result = await callClaude('You are a UAE business financial assistant. Be concise and professional.', prompt);
    res.json({ result });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── AI Customer Insights ──────────────────────────────────────────────────────
router.post('/customer-insights', auth, async (req, res) => {
  try {
    const { customerId } = req.body;
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    const invoices = await prisma.invoice.findMany({ where: { customerId }, orderBy: { date: 'desc' }, take: 20 });
    const totalBusiness = invoices.reduce((s, i) => s + i.total, 0);
    const paid = invoices.filter(i => i.status === 'paid').length;
    const overdue = invoices.filter(i => i.status === 'overdue').length;
    const prompt = `Customer: ${customer.name}, City: ${customer.city||'UAE'}, Type: ${customer.type}. Total invoices: ${invoices.length}, Total business: AED ${totalBusiness.toFixed(2)}, Paid on time: ${paid}, Overdue: ${overdue}, Current balance: AED ${customer.balance||0}. Provide 3-4 bullet insights about this customer's payment behavior and relationship value for a UAE business.`;
    const result = await callClaude('You are a UAE CRM analyst. Give actionable insights in bullet points.', prompt);
    res.json({ result });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── AI Expense Analysis ───────────────────────────────────────────────────────
router.post('/expense-analysis', auth, async (req, res) => {
  try {
    const expenses = await prisma.expense.findMany({ orderBy: { date: 'desc' }, take: 50 });
    const byCategory = expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {});
    const prompt = `Analyze these business expenses for a UAE company: ${JSON.stringify(byCategory)}. Total: AED ${expenses.reduce((s,e)=>s+e.amount,0).toFixed(2)}. Provide 3-4 insights on spending patterns and cost optimization suggestions relevant to UAE business context.`;
    const result = await callClaude('You are a UAE business financial advisor. Be specific and practical.', prompt);
    res.json({ result });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── AI Salary Review ──────────────────────────────────────────────────────────
router.post('/salary-review', auth, async (req, res) => {
  try {
    const { employeeId } = req.body;
    const emp = await prisma.employee.findUnique({ where: { id: employeeId }, include: { salaries: { take: 6, orderBy: { month: 'desc' } } } });
    const totalComp = (emp.basicSalary||0)+(emp.housing||0)+(emp.transport||0)+(emp.otherAllowance||0);
    const prompt = `UAE Employee review: ${emp.name}, ${emp.designation||'Staff'}, ${emp.department||'General'}, ${emp.nationality||''}. Total package: AED ${totalComp}/month (Basic: ${emp.basicSalary}, Housing: ${emp.housing}, Transport: ${emp.transport}). Joining: ${emp.joiningDate?new Date(emp.joiningDate).toLocaleDateString():'Unknown'}. Give a brief compensation assessment for UAE market standards in 3 bullet points.`;
    const result = await callClaude('You are a UAE HR compensation specialist. Consider UAE labour law and market rates.', prompt);
    res.json({ result });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── AI Email Draft ────────────────────────────────────────────────────────────
router.post('/draft-email', auth, async (req, res) => {
  try {
    const { type, context } = req.body;
    // type: payment_reminder | welcome | overdue | quotation_followup | salary_letter
    const prompts = {
      payment_reminder: `Draft a polite payment reminder email for UAE business context. Context: ${context}. Professional, firm but courteous tone.`,
      welcome: `Draft a welcome email for a new customer in UAE. Context: ${context}. Warm and professional.`,
      overdue: `Draft a firm but professional overdue payment notice for UAE. Context: ${context}. Reference UAE commercial law implications politely.`,
      quotation_followup: `Draft a follow-up email for a quotation sent to a UAE client. Context: ${context}.`,
      salary_letter: `Draft a formal salary certificate letter for a UAE employee. Context: ${context}. Follow UAE employment standards.`,
    };
    const result = await callClaude('You are a professional UAE business communication writer. Write formal emails suitable for UAE corporate environment. Include Subject line.', prompts[type] || `Draft a professional business email for UAE context: ${context}`);
    res.json({ result });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── AI Dashboard Insights ─────────────────────────────────────────────────────
router.post('/dashboard-insights', auth, async (req, res) => {
  try {
    const [invoices, expenses, employees, pdcCount] = await Promise.all([
      prisma.invoice.aggregate({ _sum: { total: true, paid: true }, where: { status: { not: 'cancelled' } } }),
      prisma.expense.aggregate({ _sum: { amount: true }, where: { date: { gte: new Date(new Date().setDate(1)) } } }),
      prisma.employee.count({ where: { active: true } }),
      prisma.pDCCheque.count({ where: { status: 'pending' } }),
    ]);
    const outstanding = (invoices._sum.total||0) - (invoices._sum.paid||0);
    const prompt = `UAE SME business snapshot: Outstanding receivables: AED ${outstanding.toFixed(2)}, Monthly expenses: AED ${(expenses._sum.amount||0).toFixed(2)}, Active employees: ${employees}, Pending PDC cheques: ${pdcCount}. Give 3 short actionable business insights for today.`;
    const result = await callClaude('You are a UAE SME business advisor. Give short, practical daily insights in 3 numbered points.', prompt);
    res.json({ result });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── AI VAT Advice ─────────────────────────────────────────────────────────────
router.post('/vat-advice', auth, async (req, res) => {
  try {
    const { salesVAT, purchaseVAT, netVAT } = req.body;
    const prompt = `UAE VAT 201 return data: Output VAT (sales): AED ${salesVAT}, Input VAT (purchases): AED ${purchaseVAT}, Net payable: AED ${netVAT}. Provide filing advice and 2-3 optimization tips for UAE FTA compliance.`;
    const result = await callClaude('You are a UAE FTA VAT specialist. Provide practical UAE VAT advice.', prompt);
    res.json({ result });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── AI Product Pricing ────────────────────────────────────────────────────────
router.post('/pricing-advice', auth, async (req, res) => {
  try {
    const { productId } = req.body;
    const p = await prisma.product.findUnique({ where: { id: productId } });
    const margin = p.sellPrice > 0 ? ((p.sellPrice - p.costPrice) / p.sellPrice * 100).toFixed(1) : 0;
    const prompt = `UAE product pricing analysis: ${p.name} (${p.category||'General'}). Cost: AED ${p.costPrice}, Sell price: AED ${p.sellPrice}, Margin: ${margin}%, Stock: ${p.stock} ${p.unit}. Give 2-3 pricing and stock recommendations for UAE market.`;
    const result = await callClaude('You are a UAE retail/wholesale pricing advisor.', prompt);
    res.json({ result });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── AI Chat (general business assistant) ─────────────────────────────────────
router.post('/chat', auth, async (req, res) => {
  try {
    const { message, context } = req.body;
    const result = await callClaude(
      'You are DdotsMedia ERP Assistant — a helpful UAE business management AI. You help with invoicing, HR, VAT, accounts, and general UAE business questions. Be concise and practical. You understand UAE labour law, FTA VAT rules, and UAE commercial practices.',
      context ? `Context: ${context}\n\nQuestion: ${message}` : message
    );
    res.json({ result });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
