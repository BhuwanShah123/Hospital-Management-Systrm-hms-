const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staffController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/', protect, staffController.getStaff);
router.post('/', protect, staffController.addStaff);
router.put('/:id', protect, staffController.updateStaff);
router.delete('/:id', protect, staffController.deleteStaff);

module.exports = router;
