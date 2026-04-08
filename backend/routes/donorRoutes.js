const express = require('express');
const router = express.Router();
const Donor = require('../models/Donor');
const { protect } = require('../middlewares/authMiddleware');

// Get all donors
router.get('/', protect, async (req, res) => {
    try {
        const donors = await Donor.find().sort({ createdAt: -1 });
        res.json(donors);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Add a donor
router.post('/', protect, async (req, res) => {
    const donor = new Donor(req.body);
    try {
        const newDonor = await donor.save();
        res.status(201).json(newDonor);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update a donor
router.put('/:id', protect, async (req, res) => {
    try {
        const donor = await Donor.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!donor) return res.status(404).json({ message: 'Donor not found' });
        res.json(donor);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete a donor
router.delete('/:id', protect, async (req, res) => {
    try {
        await Donor.findByIdAndDelete(req.params.id);
        res.json({ message: 'Donor deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
