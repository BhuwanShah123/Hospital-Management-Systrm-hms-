const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
    name: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    guardianName: { type: String, required: true },
    disease: { type: String, required: true },
    assignedDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
    status: { type: String, enum: ['Admitted', 'Discharged'], default: 'Admitted' },
    admissionDate: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Patient', patientSchema);
