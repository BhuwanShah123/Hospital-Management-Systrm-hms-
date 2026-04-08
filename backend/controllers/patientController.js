const Patient = require('../models/Patient');

exports.getPatients = async (req, res) => {
  const patients = await Patient.find().populate('assignedDoctor', 'name');
  res.json(patients);
};
exports.addPatient = async (req, res) => {
  const patient = await Patient.create(req.body);
  res.status(201).json(patient);
};
exports.updatePatient = async (req, res) => {
  const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(patient);
};
exports.deletePatient = async (req, res) => {
  await Patient.findByIdAndDelete(req.params.id);
  res.json({ message: 'Patient removed' });
};