const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Department = require('../models/Department');
const Appointment = require('../models/Appointment');
const Medicine = require('../models/Medicine');
const Staff = require('../models/Staff');
const Donor = require('../models/Donor');

const BedAllotment = require('../models/BedAllotment');

exports.getDashboardStats = async (req, res) => {
  try {
    const doctorsCount = await Doctor.countDocuments();
    const patientsCount = await Patient.countDocuments();
    const departmentsCount = await Department.countDocuments();
    const appointmentsCount = await Appointment.countDocuments();
    const medicinesCount = await Medicine.countDocuments();
    const nursesCount = await Staff.countDocuments({ role: 'Nurse' });
    const laboratoristsCount = await Staff.countDocuments({ role: 'Laboratorist' });
    const pharmacistsCount = await Staff.countDocuments({ role: 'Pharmacist' });
    const bloodBankCount = await Donor.countDocuments();
    const bedAllotmentsCount = await BedAllotment.countDocuments({ status: 'Allotted' });
    const medicalstaffCount = await Staff.countDocuments({ role: 'Medical Staff' });

    // Fetch 8 most recent appointments
    const recentAppointments = await Appointment.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .populate({
        path: 'doctor',
        select: 'name qualification department',
        populate: { path: 'department', select: 'name' }
      })
      .populate('department', 'name');

    // Fetch 8 most recent patients
    const recentPatients = await Patient.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .populate('assignedDoctor', 'name');

    console.log('--- DASHBOARD DATA SYNC ---');
    console.log('Appointments Found:', recentAppointments.length);
    console.log('Patients Found:', recentPatients.length);
    console.log('---------------------------');

    res.json({
      doctorsCount,
      patientsCount,
      departmentsCount,
      appointmentsCount,
      medicinesCount,
      nursesCount,
      laboratoristsCount,
      pharmacistsCount,
      donorsCount: bloodBankCount,
      bedAllotmentsCount,
      medicalstaffCount,
      recentAppointments,
      recentPatients
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};