const BedAllotment = require('../models/BedAllotment');

exports.getAllotments = async (req, res) => {
    try {
        const allotments = await BedAllotment.find();
        res.json(allotments);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.addAllotment = async (req, res) => {
    try {
        const allotment = await BedAllotment.create(req.body);
        res.status(201).json(allotment);
    } catch (err) {
        res.status(400).json({ message: 'Allotment failed' });
    }
};

exports.bulkAddAllotments = async (req, res) => {
    try {
        const { beds } = req.body;
        const result = await BedAllotment.insertMany(beds, { ordered: false });
        res.status(201).json(result);
    } catch (err) {
        res.status(400).json({ message: 'Bulk addition partially failed or some duplicates found' });
    }
};

exports.updateAllotment = async (req, res) => {
    try {
        const allotment = await BedAllotment.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!allotment) return res.status(404).json({ message: 'Allotment not found' });
        res.json(allotment);
    } catch (err) {
        res.status(400).json({ message: 'Update failed' });
    }
};

exports.deleteAllotment = async (req, res) => {
    try {
        const allotment = await BedAllotment.findByIdAndDelete(req.params.id);
        if (!allotment) return res.status(404).json({ message: 'Allotment not found' });
        res.json({ message: 'Allotment removed' });
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
};
