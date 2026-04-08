const Service = require('../models/Service');

const demoServices = [
  {
    _id: '1',
    name: 'Advanced Cardiology Care',
    description: 'Comprehensive heart evaluation including high-resolution ECG, color doppler echocardiography, and treadmill stress tests managed by premier cardiac specialists.',
    cost: 550
  },
  {
    _id: '2',
    name: '24/7 Emergency & Trauma Unit',
    description: 'Immediate response unit for acute medical emergencies, surgical trauma, and life-critical conditions with dedicated triage and advanced life-support systems.',
    cost: 350
  },
  {
    _id: '3',
    name: 'Neurology Diagnostics Suite',
    description: 'Specialized brain and nervous system evaluations featuring high-field MRI scans, specialized EEG, and comprehensive stroke management protocols.',
    cost: 1200
  },
  {
    _id: '4',
    name: 'Premier Maternity & Natal Care',
    description: 'Complete family-centered care including prenatal monitoring, safe painless delivery options, and specialized neonatal intensive care (NICU) with private luxury suites.',
    cost: 3500
  },
  {
    _id: '5',
    name: 'Intensive Care Unit (ICU/CCU)',
    description: 'High-acuity critical care monitoring for unstable patients requiring mechanical ventilation, hemodialysis, and 24/7 specialized nursing observation.',
    cost: 4500
  },
  {
    _id: '6',
    name: 'Diagnostic Laboratory Services',
    description: 'Extensive pathology testing including hematology, micro-biology, biochemistry, and molecular diagnostics with rapid-response turnaround times.',
    cost: 150
  },
  {
    _id: '7',
    name: 'Modern Surgical Suite (OR)',
    description: 'Sterile environment for elective and emergency procedures across general surgery, laparoscopy, orthopedics, and plastic surgery using minimally invasive tech.',
    cost: 5000
  },
  {
    _id: '8',
    name: 'Blood Bank & Transfusion',
    description: 'Screened and cross-matched whole blood and component therapy (platelets, plasma) available 24/7 with dedicated donor recruitment and logistics.',
    cost: 200
  },
  {
    _id: '9',
    name: 'Physiotherapy & Sports Rehab',
    description: 'Specialized physical rehabilitation for post-surgical recovery, joint mobility, and sports injuries using advanced manual therapy and robotic-assisted equipment.',
    cost: 120
  },
  {
    _id: '10',
    name: 'Outpatient Pharmacy',
    description: 'Fully stocked pharmaceutical center providing prescription drugs, vaccinations, and medication counseling with integrated digital health records.',
    cost: 80
  }
];

exports.getServices = async (req, res) => {
  try {
    const services = await Service.find();
    if (services.length > 0) {
      return res.json(services);
    }
    // Fallback to demo data if DB is empty
    res.json(demoServices);
  } catch (err) {
    // If DB is DOWN, still provide demo data for the UI
    console.warn("Database connection failed, using Demo Mode fallback.");
    res.json(demoServices);
  }
};
exports.addService = async (req, res) => {
  try {
    const service = await Service.create(req.body);
    res.status(201).json(service);
  } catch (err) {
    res.status(500).json({ message: "Database offline. Could not save service." });
  }
};
exports.updateService = async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(service);
  } catch (err) {
    res.status(500).json({ message: "Database offline." });
  }
};
exports.deleteService = async (req, res) => {
  try {
    await Service.findByIdAndDelete(req.params.id);
    res.json({ message: 'Service removed' });
  } catch (err) {
    res.status(500).json({ message: "Database offline." });
  }
};