const express = require('express');
const router = express.Router();
const { getDepartments, addDepartment, updateDepartment, deleteDepartment } = require('../controllers/departmentController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.route('/').get(protect, getDepartments).post(protect, admin, addDepartment);
router.route('/:id').put(protect, admin, updateDepartment).delete(protect, admin, deleteDepartment);

module.exports = router;