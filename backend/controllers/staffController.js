const Staff = require('../models/Staff');

exports.getStaff = async (req, res) => {
    try {
        const { role } = req.query;
        const query = role ? { role } : {};
        const staff = await Staff.find(query).populate('department');
        res.json(staff);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.addStaff = async (req, res) => {
    try {
        const { name, role, roleType, status, specialization, email, phone, department } = req.body;
        const staff = await Staff.create({ 
            name, role, roleType, status, specialization, email, phone, department 
        });
        res.status(201).json(staff);
    } catch (err) {
        console.error('Add Staff Error:', err);
        res.status(400).json({ message: 'Invalid data', error: err.message });
    }
};

exports.deleteStaff = async (req, res) => {
    try {
        const staff = await Staff.findByIdAndDelete(req.params.id);
        if (!staff) return res.status(404).json({ message: 'Staff not found' });
        res.json({ message: 'Staff removed' });
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.updateStaff = async (req, res) => {
    try {
        const staff = await Staff.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!staff) return res.status(404).json({ message: 'Staff not found' });
        res.json(staff);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
};
