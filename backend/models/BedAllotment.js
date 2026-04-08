const mongoose = require('mongoose');

const bedAllotmentSchema = new mongoose.Schema({
    patientName: { type: String, required: false }, // Patient name is not required for available or maintenance beds
    department: { type: String, required: true },
    ward: { type: String, required: true },
    bedNumber: { type: String, required: true },
    category: { type: String, enum: ['ICU', 'General', 'Emergency', 'Private'], required: true },
    admitDate: { type: Date, default: Date.now },
    status: { type: String, enum: ['Allotted', 'Available', 'Maintenance'], default: 'Available' }
}, { timestamps: true });

bedAllotmentSchema.index({ department: 1, ward: 1, bedNumber: 1 }, { unique: true });

module.exports = mongoose.model('BedAllotment', bedAllotmentSchema);
