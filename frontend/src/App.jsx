import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Login from './pages/Login';
import Register from './pages/Register';
import DashboardLayout from './layouts/DashboardLayout';
import DashboardOverview from './pages/DashboardOverview';
import Doctors from './pages/Doctors';
import Departments from './pages/Departments';
import Patients from './pages/Patients';
import Services from './pages/Services';
import Appointments from './pages/Appointments';
import BloodBank from './pages/Blood Bank';

import BedAllotments from './pages/BedAllotments';
import Settings from './pages/Settings';
import MedicalStaff from './pages/medicalstaff';
import Billing from './pages/Billing';

function App() {
  const token = localStorage.getItem('token');
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Dashboard Routes */}
        <Route path="/" element={<DashboardLayout />}>
          <Route path="dashboard" element={<DashboardOverview />} />
          <Route path="doctors" element={<Doctors />} />
          <Route path="departments" element={<Departments />} />
          <Route path="patients" element={<Patients />} />
          <Route path="services" element={<Services />} />
          <Route path="appointments" element={<Appointments />} />
          <Route path="blood-bank" element={<BloodBank />} />
          <Route path="bed-allotments" element={<BedAllotments />} />

          <Route path="medical-staff" element={<MedicalStaff />} />
          <Route path="billing" element={<Billing />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
    </Router>
  );
}

export default App;