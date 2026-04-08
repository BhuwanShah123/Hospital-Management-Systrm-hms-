const Billing = require('../models/Billing');

// Generate invoice number
const generateInvoiceNumber = () => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `INV-${timestamp}${random}`;
};

exports.getBillings = async (req, res) => {
  try {
    const billings = await Billing.find().sort({ createdAt: -1 });
    res.json(billings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addBilling = async (req, res) => {
  try {
    const billingData = { ...req.body, invoiceNumber: generateInvoiceNumber() };
    const billing = new Billing(billingData);
    await billing.save();
    res.status(201).json(billing);
  } catch (err) {
    console.error('Billing create error:', err.message);
    res.status(400).json({ message: err.message });
  }
};

exports.updateBilling = async (req, res) => {
  try {
    const billing = await Billing.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!billing) return res.status(404).json({ message: 'Billing record not found' });
    res.json(billing);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteBilling = async (req, res) => {
  try {
    const billing = await Billing.findByIdAndDelete(req.params.id);
    if (!billing) return res.status(404).json({ message: 'Billing record not found' });
    res.json({ message: 'Billing record deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addPayment = async (req, res) => {
  try {
    const billing = await Billing.findById(req.params.id);
    if (!billing) return res.status(404).json({ message: 'Billing record not found' });

    const { amount, method } = req.body;
    billing.paidAmount = (billing.paidAmount || 0) + (parseFloat(amount) || 0);
    billing.dueAmount = Math.max(0, billing.finalAmount - billing.paidAmount);
    billing.paymentMethod = method || billing.paymentMethod;

    if (billing.paidAmount >= billing.finalAmount) {
      billing.paymentStatus = 'Paid';
    } else if (billing.paidAmount > 0) {
      billing.paymentStatus = 'Partial';
    }

    await billing.save();
    res.json(billing);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getBillingStats = async (req, res) => {
  try {
    const allBillings = await Billing.find();
    let totalRevenue = 0;
    let totalPending = 0;

    allBillings.forEach(b => {
      if (b.paymentStatus === 'Paid') {
        totalRevenue += (b.finalAmount || 0);
      } else {
        totalRevenue += (b.paidAmount || 0);
        totalPending += (b.paymentStatus === 'Pending' ? (b.finalAmount || 0) : (b.dueAmount || 0));
      }
    });

    const totalInvoices = allBillings.length;
    const paidCount = allBillings.filter(b => b.paymentStatus === 'Paid').length;
    const pendingCount = allBillings.filter(b => b.paymentStatus === 'Pending').length;
    const partialCount = allBillings.filter(b => b.paymentStatus === 'Partial').length;
    const overdueCount = allBillings.filter(b => b.paymentStatus === 'Overdue').length;
    const insuranceClaims = allBillings.filter(b => b.claimStatus && b.claimStatus !== 'Not Filed').length;

    res.json({
      totalRevenue, totalPending, totalInvoices,
      paidCount, pendingCount, partialCount, overdueCount, insuranceClaims
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
