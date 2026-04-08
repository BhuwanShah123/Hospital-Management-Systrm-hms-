const express = require('express');
const router = express.Router();
const { getServices, addService, updateService, deleteService } = require('../controllers/serviceController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.route('/').get(protect, getServices).post(protect, admin, addService);
router.route('/:id').put(protect, admin, updateService).delete(protect, admin, deleteService);

module.exports = router;