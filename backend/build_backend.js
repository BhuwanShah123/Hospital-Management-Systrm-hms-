const fs = require('fs');
const path = require('path');

const dir = (p) => path.join(__dirname, p);

const files = {
    'middlewares/authMiddleware.js': `
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      next();
    } catch (error) {
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }
  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'Admin') {
    next();
  } else {
    res.status(401).json({ message: 'Not authorized as an admin' });
  }
};

module.exports = { protect, admin };
`,
    'middlewares/errorMiddleware.js': `
const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode ? res.statusCode : 500;
  res.status(statusCode);
  res.json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};
module.exports = { errorHandler };
`,
    'controllers/authController.js': `
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

exports.registerUser = async (req, res) => {
  const { name, email, password, role } = req.body;
  const userExists = await User.findOne({ email });
  if (userExists) {
    return res.status(400).json({ message: 'User already exists' });
  }
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);
  const user = await User.create({ name, email, password: hashedPassword, role });
  if (user) {
    res.status(201).json({
      _id: user._id, name: user.name, email: user.email, role: user.role, token: generateToken(user._id)
    });
  } else {
    res.status(400).json({ message: 'Invalid user data' });
  }
};

exports.loginUser = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (user && (await bcrypt.compare(password, user.password))) {
    res.json({
      _id: user._id, name: user.name, email: user.email, role: user.role, token: generateToken(user._id)
    });
  } else {
    res.status(401).json({ message: 'Invalid email or password' });
  }
};
`,
    'controllers/dashboardController.js': `
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Department = require('../models/Department');

exports.getDashboardStats = async (req, res) => {
  try {
    const doctorsCount = await Doctor.countDocuments();
    const patientsCount = await Patient.countDocuments();
    const departmentsCount = await Department.countDocuments();
    res.json({ doctorsCount, patientsCount, departmentsCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
`,
    'controllers/doctorController.js': `
const Doctor = require('../models/Doctor');

exports.getDoctors = async (req, res) => {
  const doctors = await Doctor.find().populate('department', 'name');
  res.json(doctors);
};

exports.addDoctor = async (req, res) => {
  const doctor = await Doctor.create(req.body);
  res.status(201).json(doctor);
};

exports.updateDoctor = async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(doctor);
};

exports.deleteDoctor = async (req, res) => {
  await Doctor.findByIdAndDelete(req.params.id);
  res.json({ message: 'Doctor removed' });
};
`,
    'controllers/departmentController.js': `
const Department = require('../models/Department');

exports.getDepartments = async (req, res) => {
  const departments = await Department.find();
  res.json(departments);
};
exports.addDepartment = async (req, res) => {
  const department = await Department.create(req.body);
  res.status(201).json(department);
};
exports.updateDepartment = async (req, res) => {
  const department = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(department);
};
exports.deleteDepartment = async (req, res) => {
  await Department.findByIdAndDelete(req.params.id);
  res.json({ message: 'Department removed' });
};
`,
    'controllers/patientController.js': `
const Patient = require('../models/Patient');

exports.getPatients = async (req, res) => {
  const patients = await Patient.find().populate('assignedDoctor', 'name');
  res.json(patients);
};
exports.addPatient = async (req, res) => {
  const patient = await Patient.create(req.body);
  res.status(201).json(patient);
};
exports.updatePatient = async (req, res) => {
  const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(patient);
};
exports.deletePatient = async (req, res) => {
  await Patient.findByIdAndDelete(req.params.id);
  res.json({ message: 'Patient removed' });
};
`,
    'controllers/serviceController.js': `
const Service = require('../models/Service');

exports.getServices = async (req, res) => {
  const services = await Service.find();
  res.json(services);
};
exports.addService = async (req, res) => {
  const service = await Service.create(req.body);
  res.status(201).json(service);
};
exports.updateService = async (req, res) => {
  const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(service);
};
exports.deleteService = async (req, res) => {
  await Service.findByIdAndDelete(req.params.id);
  res.json({ message: 'Service removed' });
};
`,
    'controllers/appointmentController.js': `
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Department = require('../models/Department');

exports.getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('doctor')
      .populate('department')
      .sort({ createdAt: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.addAppointment = async (req, res) => {
  const appointment = await Appointment.create(req.body);
  res.status(201).json(appointment);
};
exports.updateAppointment = async (req, res) => {
  const appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(appointment);
};
exports.deleteAppointment = async (req, res) => {
  await Appointment.findByIdAndDelete(req.params.id);
  res.json({ message: 'Appointment removed' });
};
`,
    'routes/authRoutes.js': `
const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/authController');

router.post('/register', registerUser);
router.post('/login', loginUser);

module.exports = router;
`,
    'routes/dashboardRoutes.js': `
const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/dashboardController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.get('/', protect, getDashboardStats);

module.exports = router;
`,
    'routes/doctorRoutes.js': `
const express = require('express');
const router = express.Router();
const { getDoctors, addDoctor, updateDoctor, deleteDoctor } = require('../controllers/doctorController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.route('/').get(protect, getDoctors).post(protect, admin, addDoctor);
router.route('/:id').put(protect, admin, updateDoctor).delete(protect, admin, deleteDoctor);

module.exports = router;
`,
    'routes/departmentRoutes.js': `
const express = require('express');
const router = express.Router();
const { getDepartments, addDepartment, updateDepartment, deleteDepartment } = require('../controllers/departmentController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.route('/').get(protect, getDepartments).post(protect, admin, addDepartment);
router.route('/:id').put(protect, admin, updateDepartment).delete(protect, admin, deleteDepartment);

module.exports = router;
`,
    'routes/patientRoutes.js': `
const express = require('express');
const router = express.Router();
const { getPatients, addPatient, updatePatient, deletePatient } = require('../controllers/patientController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/').get(protect, getPatients).post(protect, addPatient);
router.route('/:id').put(protect, updatePatient).delete(protect, deletePatient);

module.exports = router;
`,
    'routes/serviceRoutes.js': `
const express = require('express');
const router = express.Router();
const { getServices, addService, updateService, deleteService } = require('../controllers/serviceController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.route('/').get(protect, getServices).post(protect, admin, addService);
router.route('/:id').put(protect, admin, updateService).delete(protect, admin, deleteService);

module.exports = router;
`,
    'routes/appointmentRoutes.js': `
const express = require('express');
const router = express.Router();
const { getAppointments, addAppointment, updateAppointmentStatus, deleteAppointment } = require('../controllers/appointmentController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.route('/').get(protect, getAppointments).post(protect, addAppointment);
router.route('/:id').put(protect, admin, updateAppointmentStatus).delete(protect, admin, deleteAppointment);

module.exports = router;
`,
    'server.js': `
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');
const { errorHandler } = require('./middlewares/errorMiddleware');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => console.log('MongoDB Connected'))
  .catch((err) => console.log(err));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/doctors', require('./routes/doctorRoutes'));
app.use('/api/departments', require('./routes/departmentRoutes'));
app.use('/api/patients', require('./routes/patientRoutes'));
app.use('/api/services', require('./routes/serviceRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(\`Server running on port \${PORT}\`));
`,
    '.env': `
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/hospital_db
JWT_SECRET=supersecretjwtkey123
`
};

for (const [filePath, content] of Object.entries(files)) {
    const fullPath = dir(filePath);
    const dirName = path.dirname(fullPath);
    if (!fs.existsSync(dirName)) {
        fs.mkdirSync(dirName, { recursive: true });
    }
    fs.writeFileSync(fullPath, content.trim());
}
console.log('Backend boilerplate generated successfully.');
