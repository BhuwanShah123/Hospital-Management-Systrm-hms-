// ---------------------------------------------------------------
// server.js – Express + Mongoose bootstrap
// ---------------------------------------------------------------
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');
const { errorHandler } = require('./middlewares/errorMiddleware');

dotenv.config(); // Load .env before anything else

const app = express();

app.use(cors());
app.use(express.json());
require('./models/Department');
require('./models/Doctor');
require('./models/Patient');
require('./models/Appointment');
require('./models/Staff');
require('./models/Donor');
require('./models/BedAllotment');
require('./models/Billing');

// ---------------------------------------------------------------
// 1️⃣  Mongoose connection – with robust error handling
// ---------------------------------------------------------------
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      maxPoolSize: 10,                  // Connection pool size
      serverSelectionTimeoutMS: 5000,   // Server selection timeout
      socketTimeoutMS: 45000,           // Socket timeout
    });
    console.log('✅ MongoDB Connected');
  } catch (err) {
    // 2️⃣  Detailed logging
    console.error('❌ MongoDB connection error:');
    console.error('   Message :', err.message);
    console.error('   Stack   :', err.stack);
    console.error('   Env vars: MONGO_URI =', process.env.MONGO_URI);
    // 3️⃣  Stop the process – no point running the API without a DB
    process.exit(1);
  }
};

connectDB(); // fire it off immediately

// ---------------------------------------------------------------
// 4️⃣  Simple health‑check route (no DB query, just "up")
// ---------------------------------------------------------------
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ---------------------------------------------------------------
// Route registrations (unchanged)
// ---------------------------------------------------------------
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/doctors', require('./routes/doctorRoutes'));
app.use('/api/departments', require('./routes/departmentRoutes'));
app.use('/api/patients', require('./routes/patientRoutes'));
app.use('/api/services', require('./routes/serviceRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/donors', require('./routes/donorRoutes'));
app.use('/api/staff', require('./routes/staffRoutes'));
app.use('/api/allotments', require('./routes/allotmentRoutes'));
app.use('/api/billings', require('./routes/billingRoutes'));

app.use(errorHandler);

// ---------------------------------------------------------------
// Server start
// ---------------------------------------------------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on port ${PORT}`)
);