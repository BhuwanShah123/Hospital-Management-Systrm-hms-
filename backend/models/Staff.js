const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
    name: { type: String, required: true },
    role: { 
        type: String, 
        enum: ['Nurse', 'Laboratorist', 'Pharmacist', 'Accountant', 'Medical Staff'], 
        required: true 
    },
    roleType: { type: String }, // e.g., 'Nurse', 'Technician' within Medical Staff
    status: { type: String, default: 'On Duty' },
    specialization: { type: String },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' }
}, { timestamps: true });

module.exports = mongoose.model('Staff', staffSchema);
