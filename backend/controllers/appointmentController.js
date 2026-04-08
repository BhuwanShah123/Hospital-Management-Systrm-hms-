const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Department = require('../models/Department');

exports.getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('doctor')
      .populate('department')
      .sort({ createdAt: -1 });

    // Server-side Debugging
    console.log('--- APPOINTMENTS FETCH ---');
    if (appointments.length > 0) {
      console.log('Sample Apt Department:', appointments[0].department);
      console.log('Sample Apt Doctor Dept:', appointments[0].doctor?.department);
    }
    
    res.json(appointments);
  } catch (err) {
    console.error('Fetch error:', err);
    res.status(500).json({ message: err.message });
  }
};
exports.addAppointment = async (req, res) => {
  const appointment = await Appointment.create(req.body);
  res.status(201).json(appointment);
};
exports.updateAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(appointment);
  } catch (err) {
    res.status(400).json({ message: 'Update failed', error: err.message });
  }
};
exports.deleteAppointment = async (req, res) => {
  await Appointment.findByIdAndDelete(req.params.id);
  res.json({ message: 'Appointment removed' });
};