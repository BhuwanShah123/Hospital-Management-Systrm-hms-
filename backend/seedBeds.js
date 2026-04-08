require('dotenv').config();
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hospital_db';

const BedAllotment = mongoose.model('BedAllotment', new mongoose.Schema({
    patientName: String,
    department: { type: String, required: true },
    ward: { type: String, required: true },
    bedNumber: { type: String, required: true, unique: true },
    category: { type: String, enum: ['ICU', 'General', 'Emergency', 'Private'], required: true },
    status: { type: String, enum: ['Allotted', 'Available', 'Maintenance'], default: 'Available' }
}));

const departments = ['Cardiology', 'Orthopedics', 'Pediatrics', 'Neurology', 'Emergency', 'ICU'];

async function seed() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB');

        const beds = [];
        for (const dept of departments) {
            const prefix = dept.substring(0, 4).toUpperCase();
            for (let i = 1; i <= 300; i++) {
                const bedNum = `${prefix}-${i.toString().padStart(3, '0')}`;
                beds.push({
                    patientName: 'AVAILABLE',
                    department: dept,
                    ward: 'Ward A-1',
                    bedNumber: bedNum,
                    category: dept === 'ICU' ? 'ICU' : (dept === 'Emergency' ? 'Emergency' : 'General'),
                    status: 'Available'
                });
            }
        }

        console.log(`Preparing to insert ${beds.length} beds...`);
        try {
            await BedAllotment.insertMany(beds, { ordered: false });
            console.log('Beds seeded successfully');
        } catch (e) {
            console.log(`Some beds already existed, inserted the rest.`);
        }

        mongoose.connection.close();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

seed();
