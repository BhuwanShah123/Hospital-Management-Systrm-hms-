const express = require('express');
const router = express.Router();
const { getAppointments, addAppointment, updateAppointment, deleteAppointment } = require('../controllers/appointmentController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.route('/').get(protect, getAppointments).post(protect, addAppointment);
router.route('/:id').put(protect, admin, updateAppointment).delete(protect, admin, deleteAppointment);

module.exports = router;