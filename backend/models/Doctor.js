const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    qualification: { type: String, required: true },
    experience: { type: Number, required: true },
    age: { type: Number },
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);
