const express = require('express');
const router = express.Router();
const allotmentController = require('../controllers/allotmentController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/', protect, allotmentController.getAllotments);
router.post('/', protect, allotmentController.addAllotment);
router.post('/bulk', protect, allotmentController.bulkAddAllotments);
router.put('/:id', protect, allotmentController.updateAllotment);
router.delete('/:id', protect, allotmentController.deleteAllotment);

module.exports = router;
