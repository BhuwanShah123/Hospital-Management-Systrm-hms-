const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Department = require('./models/Department');
const Doctor = require('./models/Doctor');
const Service = require('./models/Service');

dotenv.config();

const seedData = async () => {
    try {
        await mongoose.connect('mongodb://localhost:27017/hospital_db', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected for Seeding');

        // 1. Clear existing generic data if needed (optional, doing it to ensure clean state for demo)
        await Department.deleteMany();
        await Doctor.deleteMany();
        await Service.deleteMany();

        // 2. Add Departments
        const departments = await Department.insertMany([
            { name: 'Cardiology', description: 'Heart and cardiovascular system care.' },
            { name: 'Neurology', description: 'Brain, spinal cord, and nervous system.' },
            { name: 'Pediatrics', description: 'Medical care for infants, children, and adolescents.' },
            { name: 'Orthopedics', description: 'Bones, joints, ligaments, tendons, and muscles.' },
            { name: 'Emergency', description: 'Immediate treatment for acute illnesses and trauma.' }
        ]);

        console.log('Departments seeded');

        // 3. Add Doctors
        await Doctor.insertMany([
            {
                name: 'Dr. Sarah Jenkins',
                email: 'sarah.jenkins@hospital.com',
                phone: '555-0101',
                department: departments[0]._id, // Cardiology
                qualification: 'MD, FACC',
                experience: 15
            },
            {
                name: 'Dr. Marcus Webb',
                email: 'marcus.webb@hospital.com',
                phone: '555-0102',
                department: departments[1]._id, // Neurology
                qualification: 'MD, PhD',
                experience: 12
            },
            {
                name: 'Dr. Emily Chen',
                email: 'emily.chen@hospital.com',
                phone: '555-0103',
                department: departments[2]._id, // Pediatrics
                qualification: 'MD, FAAP',
                experience: 8
            },
            {
                name: 'Dr. Robert Torres',
                email: 'robert.torres@hospital.com',
                phone: '555-0104',
                department: departments[3]._id, // Orthopedics
                qualification: 'DO, Orthopedic Surgery',
                experience: 20
            }
        ]);

        console.log('Doctors seeded');

        // 4. Add Services
        await Service.insertMany([
            { name: 'General Consultation', description: 'Standard medical consultation and physical examination.', cost: 100 },
            { name: 'ECHO Cardigram', description: 'Ultrasound of the heart to check its structure and function.', cost: 450 },
            { name: 'MRI Scan', description: 'Magnetic resonance imaging for detailed internal organ imaging.', cost: 1200 },
            { name: 'X-Ray', description: 'Radiography to examine bones and dense structures.', cost: 150 },
            { name: 'Blood Test Panel', description: 'Comprehensive metabolic and complete blood count panel.', cost: 80 }
        ]);

        console.log('Services seeded');

        console.log('Seeding Complete!');
        process.exit();
    } catch (error) {
        console.error('Error during seeding:', error);
        process.exit(1);
    }
};

seedData();
