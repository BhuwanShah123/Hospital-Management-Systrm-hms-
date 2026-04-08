const Department = require('../models/Department');

exports.getDepartments = async (req, res) => {
  const departments = await Department.find();
  res.json(departments);
};
exports.addDepartment = async (req, res) => {
  const department = await Department.create(req.body);
  res.status(201).json(department);
};
exports.updateDepartment = async (req, res) => {
  const department = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(department);
};
exports.deleteDepartment = async (req, res) => {
  await Department.findByIdAndDelete(req.params.id);
  res.json({ message: 'Department removed' });
};