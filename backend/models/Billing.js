const mongoose = require('mongoose');

const billingSchema = new mongoose.Schema({
  invoiceNumber: { type: String },
  patientName: { type: String, required: true },
  patientPhone: { type: String },
  patientEmail: { type: String },
  patientAddress: { type: String },
  doctor: { type: String },
  department: { type: String },
  insuranceProvider: { type: String },
  insurancePolicyNumber: { type: String },
  claimStatus: { type: String, enum: ['Not Filed', 'Submitted', 'In Review', 'Approved', 'Denied'], default: 'Not Filed' },
  services: [{
    name: { type: String, default: '' },
    category: { type: String, default: '' },
    quantity: { type: Number, default: 1 },
    unitCost: { type: Number, default: 0 },
    totalCost: { type: Number, default: 0 }
  }],
  totalAmount: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  taxAmount: { type: Number, default: 0 },
  insuranceAmount: { type: Number, default: 0 },
  finalAmount: { type: Number, default: 0 },
  paidAmount: { type: Number, default: 0 },
  dueAmount: { type: Number, default: 0 },
  paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Partial', 'Overdue'], default: 'Pending' },
  paymentMethod: { type: String, enum: ['Cash', 'Card', 'Insurance', 'Bank Transfer', 'Online', 'Other'], default: 'Cash' },
  dueDate: { type: Date },
  notes: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Billing', billingSchema);
