const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Staff = require('./models/Staff');
const Medicine = require('./models/Medicine');
const Donor = require('./models/Donor');
const Patient = require('./models/Patient');
const Appointment = require('./models/Appointment');

dotenv.config();

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Clear existing
        await Staff.deleteMany({});
        await Medicine.deleteMany({});
        await Donor.deleteMany({});

        // Seed Staff
        await Staff.insertMany([
            { name: 'Sarah Wilson', role: 'Nurse', email: 'sarah@hms.com', phone: '1234567890' },
            { name: 'James Bay', role: 'Nurse', email: 'james@hms.com', phone: '1122334455' },
            { name: 'Dr. Kevin Hart', role: 'Laboratorist', email: 'kevin@hms.com', phone: '9988776655' },
            { name: 'Lena Headey', role: 'Pharmacist', email: 'lena@hms.com', phone: '7766554433' },
            { name: 'Tyrion Lannister', role: 'Accountant', email: 'tyrion@hms.com', phone: '5544332211' }
        ]);

        // Seed Medicines
        await Medicine.insertMany([
            { name: 'Paracetamol', category: 'Analgesic', price: 10, stock: 500, expiryDate: new Date('2026-12-31') },
            { name: 'Amoxicillin', category: 'Antibiotic', price: 25, stock: 200, expiryDate: new Date('2027-01-15') },
            { name: 'Insulin', category: 'Hormone', price: 45, stock: 100, expiryDate: new Date('2026-06-20') }
        ]);

        // Seed Donors
        await Donor.insertMany([
            { name: 'Tony Stark', bloodGroup: 'O+', phone: '9000000001', lastDonationDate: new Date('2026-01-10') },
            { name: 'Steve Rogers', bloodGroup: 'A+', phone: '9000000002', lastDonationDate: new Date('2026-02-15') },
            { name: 'Bruce Banner', bloodGroup: 'B-', phone: '9000000003', lastDonationDate: new Date('2025-11-20') }
        ]);

        console.log('Data seeded successfully');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seed();
