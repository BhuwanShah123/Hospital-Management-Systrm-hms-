const express = require('express');
const router = express.Router();
const { getDoctors, addDoctor, updateDoctor, deleteDoctor } = require('../controllers/doctorController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.route('/').get(protect, getDoctors).post(protect, admin, addDoctor);
router.route('/:id').put(protect, admin, updateDoctor).delete(protect, admin, deleteDoctor);

module.exports = router;