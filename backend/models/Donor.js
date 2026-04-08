const mongoose = require('mongoose');

const donorSchema = new mongoose.Schema({
    name: { type: String, required: true },
    bloodGroup: { type: String, required: true },
    phone: { type: String, required: true },
    lastDonationDate: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Donor', donorSchema);
