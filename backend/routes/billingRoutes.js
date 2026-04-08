const express = require('express');
const router = express.Router();
const { getBillings, addBilling, updateBilling, deleteBilling, addPayment, getBillingStats } = require('../controllers/billingController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/').get(protect, getBillings).post(protect, addBilling);
router.route('/stats').get(protect, getBillingStats);
router.route('/:id').put(protect, updateBilling).delete(protect, deleteBilling);
router.route('/:id/payment').post(protect, addPayment);

module.exports = router;
