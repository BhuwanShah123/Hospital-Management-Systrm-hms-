const fs = require('fs');
const path = require('path');

const dir = (p) => path.join(__dirname, p);

const files = {
    'src/index.css': `
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background-color: #f3f4f6;
}
`,
    'tailwind.config.js': `
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
`,
    'src/App.jsx': `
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

function App() {
  const token = localStorage.getItem('token');
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Protected Dashboard Routes */}
        <Route path="/" element={<DashboardLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardOverview />} />
          <Route path="doctors" element={<Doctors />} />
          <Route path="departments" element={<Departments />} />
          <Route path="patients" element={<Patients />} />
          <Route path="services" element={<Services />} />
          <Route path="appointments" element={<Appointments />} />
        </Route>
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
    </Router>
  );
}

export default App;
`,
    'src/layouts/DashboardLayout.jsx': `
import React, { useEffect } from 'react';
import { Outlet, Navigate, Link, useNavigate } from 'react-router-dom';

const DashboardLayout = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-md">
        <div className="p-4 bg-blue-600 text-white text-xl font-bold">
          Hospital MS
        </div>
        <nav className="mt-4 px-2">
          <Link to="/dashboard" className="block py-2 px-4 rounded hover:bg-gray-200">Dashboard</Link>
          <Link to="/doctors" className="block py-2 px-4 rounded hover:bg-gray-200">Doctors</Link>
          {role === 'Admin' && <Link to="/departments" className="block py-2 px-4 rounded hover:bg-gray-200">Departments</Link>}
          <Link to="/patients" className="block py-2 px-4 rounded hover:bg-gray-200">Patients</Link>
          <Link to="/services" className="block py-2 px-4 rounded hover:bg-gray-200">Services</Link>
          <Link to="/appointments" className="block py-2 px-4 rounded hover:bg-gray-200">Appointments</Link>
          <button onClick={handleLogout} className="w-full text-left mt-10 py-2 px-4 rounded hover:bg-red-500 hover:text-white transition">Logout</button>
        </nav>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <header className="bg-white shadow p-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold">Dashboard</h2>
          <div>
            <span className="mr-4">Role: {role}</span>
          </div>
        </header>
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
`,
    'src/pages/Login.jsx': `
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.role);
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-6 text-center text-blue-600">HMS Login</h2>
        <form onSubmit={handleLogin}>
          <div className="mb-4">
            <label className="block text-gray-700">Email</label>
            <input type="email" required className="w-full border p-2 rounded mt-1" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700">Password</label>
            <input type="password" required className="w-full border p-2 rounded mt-1" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded">Login</button>
        </form>
        <p className="mt-4 text-center">Don't have an account? <Link to="/register" className="text-blue-500">Register</Link></p>
      </div>
    </div>
  );
};

export default Login;
`,
    'src/pages/Register.jsx': `
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'Admin' });
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/register', formData);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.role);
      toast.success('Registration successful!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-6 text-center text-blue-600">HMS Register</h2>
        <form onSubmit={handleRegister}>
          <div className="mb-4">
            <label className="block text-gray-700">Name</label>
            <input type="text" required className="w-full border p-2 rounded mt-1" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700">Email</label>
            <input type="email" required className="w-full border p-2 rounded mt-1" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700">Password</label>
            <input type="password" required className="w-full border p-2 rounded mt-1" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded">Register</button>
        </form>
        <p className="mt-4 text-center">Already have an account? <Link to="/login" className="text-blue-500">Login</Link></p>
      </div>
    </div>
  );
};

export default Register;
`,
    'src/pages/DashboardOverview.jsx': `
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const DashboardOverview = () => {
  const [stats, setStats] = useState({ doctorsCount: 0, patientsCount: 0, departmentsCount: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/dashboard', {
          headers: { Authorization: \`Bearer \${token}\` }
        });
        setStats(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Overview</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded shadow border-l-4 border-blue-500">
          <h3 className="text-gray-500 text-lg">Total Doctors</h3>
          <p className="text-3xl font-bold">{stats.doctorsCount}</p>
        </div>
        <div className="bg-white p-6 rounded shadow border-l-4 border-green-500">
          <h3 className="text-gray-500 text-lg">Total Patients</h3>
          <p className="text-3xl font-bold">{stats.patientsCount}</p>
        </div>
        <div className="bg-white p-6 rounded shadow border-l-4 border-purple-500">
          <h3 className="text-gray-500 text-lg">Total Departments</h3>
          <p className="text-3xl font-bold">{stats.departmentsCount}</p>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
`,
    'src/pages/Doctors.jsx': `
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', department: '', qualification: '', experience: '' });
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  const fetchDoctors = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/doctors', { headers: { Authorization: \`Bearer \${token}\` } });
      setDoctors(res.data);
    } catch (err) { toast.error('Failed to load doctors'); }
  };

  const fetchDepartments = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/departments', { headers: { Authorization: \`Bearer \${token}\` } });
      setDepartments(res.data);
    } catch (err) {}
  };

  useEffect(() => {
    fetchDoctors();
    fetchDepartments();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/doctors', formData, { headers: { Authorization: \`Bearer \${token}\` } });
      toast.success('Doctor added');
      fetchDoctors();
      setFormData({ name: '', email: '', phone: '', department: '', qualification: '', experience: '' });
    } catch (err) { toast.error('Failed to add doctor'); }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(\`http://localhost:5000/api/doctors/\${id}\`, { headers: { Authorization: \`Bearer \${token}\` } });
      toast.success('Doctor deleted');
      fetchDoctors();
    } catch (err) { toast.error('Delete failed'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Doctors</h1>
      
      {role === 'Admin' && (
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 grid grid-cols-2 gap-4">
          <input type="text" placeholder="Name" required className="border p-2" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
          <input type="email" placeholder="Email" required className="border p-2" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
          <input type="text" placeholder="Phone" required className="border p-2" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
          <select required className="border p-2" value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value})}>
            <option value="">Select Department</option>
            {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
          <input type="text" placeholder="Qualification" required className="border p-2" value={formData.qualification} onChange={(e) => setFormData({...formData, qualification: e.target.value})} />
          <input type="number" placeholder="Experience (years)" required className="border p-2" value={formData.experience} onChange={(e) => setFormData({...formData, experience: e.target.value})} />
          <button type="submit" className="bg-blue-600 text-white p-2 rounded col-span-2">Add Doctor</button>
        </form>
      )}

      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Department</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Experience</th>
              {role === 'Admin' && <th className="p-3">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {doctors.map(doc => (
              <tr key={doc._id} className="border-b">
                <td className="p-3">{doc.name}</td>
                <td className="p-3">{doc.department?.name || 'N/A'}</td>
                <td className="p-3">{doc.phone}</td>
                <td className="p-3">{doc.experience} years</td>
                {role === 'Admin' && (
                  <td className="p-3">
                    <button onClick={() => handleDelete(doc._id)} className="text-red-500 hover:text-red-700">Delete</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Doctors;
`,
    'src/pages/Departments.jsx': `
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const token = localStorage.getItem('token');

  const fetchDeps = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/departments', { headers: { Authorization: \`Bearer \${token}\` } });
      setDepartments(res.data);
    } catch (err) {}
  };

  useEffect(() => { fetchDeps(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/departments', formData, { headers: { Authorization: \`Bearer \${token}\` } });
      toast.success('Department added');
      fetchDeps();
      setFormData({ name: '', description: '' });
    } catch (err) { toast.error('Error adding department'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Departments</h1>
      
      <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6">
        <input type="text" placeholder="Name" required className="border p-2 w-full mb-2" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
        <textarea placeholder="Description" className="border p-2 w-full mb-2" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})}></textarea>
        <button type="submit" className="bg-blue-600 text-white p-2 rounded">Add Department</button>
      </form>

      <ul className="bg-white rounded shadow p-4">
        {departments.map(d => (
          <li key={d._id} className="border-b py-2">{d.name} - <span className="text-gray-500">{d.description}</span></li>
        ))}
      </ul>
    </div>
  );
};
export default Departments;
`,
    'src/pages/Patients.jsx': `
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [formData, setFormData] = useState({ name: '', age: '', gender: 'Male', phone: '', address: '', disease: '', assignedDoctor: '' });
  const token = localStorage.getItem('token');

  const fetchData = async () => {
    try {
      const pRes = await axios.get('http://localhost:5000/api/patients', { headers: { Authorization: \`Bearer \${token}\` } });
      setPatients(pRes.data);
      const dRes = await axios.get('http://localhost:5000/api/doctors', { headers: { Authorization: \`Bearer \${token}\` } });
      setDoctors(dRes.data);
    } catch (err) {}
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/patients', formData, { headers: { Authorization: \`Bearer \${token}\` } });
      toast.success('Patient added');
      fetchData();
    } catch (err) { toast.error('Failed to add patient'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Patients</h1>
      <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 grid grid-cols-2 gap-4">
        <input type="text" placeholder="Name" required className="border p-2" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
        <input type="number" placeholder="Age" required className="border p-2" value={formData.age} onChange={(e) => setFormData({...formData, age: e.target.value})} />
        <select required className="border p-2" value={formData.gender} onChange={(e) => setFormData({...formData, gender: e.target.value})}>
          <option>Male</option><option>Female</option><option>Other</option>
        </select>
        <input type="text" placeholder="Phone" required className="border p-2" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
        <input type="text" placeholder="Address" required className="border p-2" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} />
        <input type="text" placeholder="Disease" required className="border p-2" value={formData.disease} onChange={(e) => setFormData({...formData, disease: e.target.value})} />
        <select className="border p-2 col-span-2" value={formData.assignedDoctor} onChange={(e) => setFormData({...formData, assignedDoctor: e.target.value})}>
          <option value="">Assign Doctor (Optional)</option>
          {doctors.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
        </select>
        <button type="submit" className="bg-blue-600 text-white p-2 rounded col-span-2">Add Patient</button>
      </form>

      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Age</th>
              <th className="p-3">Disease</th>
              <th className="p-3">Doctor</th>
            </tr>
          </thead>
          <tbody>
            {patients.map(p => (
              <tr key={p._id} className="border-b">
                <td className="p-3">{p.name}</td>
                <td className="p-3">{p.age}</td>
                <td className="p-3">{p.disease}</td>
                <td className="p-3">{p.assignedDoctor?.name || 'Unassigned'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
export default Patients;
`,
    'src/pages/Services.jsx': `
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const Services = () => {
  const [services, setServices] = useState([]);
  const [formData, setFormData] = useState({ name: '', description: '', cost: '' });
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  const fetchServices = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/services', { headers: { Authorization: \`Bearer \${token}\` } });
      setServices(res.data);
    } catch (err) {}
  };

  useEffect(() => { fetchServices(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/services', formData, { headers: { Authorization: \`Bearer \${token}\` } });
      toast.success('Service added');
      fetchServices();
    } catch (err) { toast.error('Error adding service'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Hospital Services</h1>
      {role === 'Admin' && (
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 flex gap-4">
          <input type="text" placeholder="Service Name" required className="border p-2 flex-1" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
          <input type="text" placeholder="Description" required className="border p-2 flex-1" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
          <input type="number" placeholder="Cost" required className="border p-2 w-24" value={formData.cost} onChange={(e) => setFormData({...formData, cost: e.target.value})} />
          <button type="submit" className="bg-blue-600 text-white p-2 rounded">Add</button>
        </form>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {services.map(s => (
          <div key={s._id} className="bg-white p-4 rounded shadow">
            <h3 className="text-xl font-bold">{s.name}</h3>
            <p className="text-gray-600">{s.description}</p>
            <p className="font-bold mt-2 text-green-600">$\${s.cost}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
export default Services;
`,
    'src/pages/Appointments.jsx': `
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [formData, setFormData] = useState({ patientName: '', patientPhone: '', doctor: '', date: '' });
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  const fetchData = async () => {
    try {
      const aRes = await axios.get('http://localhost:5000/api/appointments', { headers: { Authorization: \`Bearer \${token}\` } });
      setAppointments(aRes.data);
      const dRes = await axios.get('http://localhost:5000/api/doctors', { headers: { Authorization: \`Bearer \${token}\` } });
      setDoctors(dRes.data);
    } catch (err) {}
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/appointments', formData, { headers: { Authorization: \`Bearer \${token}\` } });
      toast.success('Appointment booked');
      fetchData();
    } catch (err) { toast.error('Failed to book appointment'); }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(\`http://localhost:5000/api/appointments/\${id}\`, { status }, { headers: { Authorization: \`Bearer \${token}\` } });
      toast.success('Status updated');
      fetchData();
    } catch (err) { toast.error('Failed to update status'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Appointments</h1>
      <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 grid grid-cols-2 gap-4">
        <input type="text" placeholder="Patient Name" required className="border p-2" value={formData.patientName} onChange={(e) => setFormData({...formData, patientName: e.target.value})} />
        <input type="text" placeholder="Phone" required className="border p-2" value={formData.patientPhone} onChange={(e) => setFormData({...formData, patientPhone: e.target.value})} />
        <select required className="border p-2" value={formData.doctor} onChange={(e) => setFormData({...formData, doctor: e.target.value})}>
          <option value="">Select Doctor</option>
          {doctors.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
        </select>
        <input type="datetime-local" required className="border p-2" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} />
        <button type="submit" className="bg-blue-600 text-white p-2 rounded col-span-2">Book Appointment</button>
      </form>

      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-3">Patient</th>
              <th className="p-3">Doctor</th>
              <th className="p-3">Date</th>
              <th className="p-3">Status</th>
              {role === 'Admin' && <th className="p-3">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {appointments.map(a => (
              <tr key={a._id} className="border-b">
                <td className="p-3">{a.patientName} ({a.patientPhone})</td>
                <td className="p-3">{a.doctor?.name}</td>
                <td className="p-3">{new Date(a.date).toLocaleString()}</td>
                <td className="p-3">
                  <span className={\`px-2 py-1 rounded text-white \${a.status === 'Approved' ? 'bg-green-500' : a.status === 'Rejected' ? 'bg-red-500' : 'bg-yellow-500'}\`}>
                    {a.status}
                  </span>
                </td>
                {role === 'Admin' && (
                  <td className="p-3 flex gap-2">
                    {a.status === 'Pending' && (
                      <>
                        <button onClick={() => updateStatus(a._id, 'Approved')} className="bg-green-500 text-white px-2 py-1 rounded">Approve</button>
                        <button onClick={() => updateStatus(a._id, 'Rejected')} className="bg-red-500 text-white px-2 py-1 rounded">Reject</button>
                      </>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
export default Appointments;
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
console.log('Frontend boilerplate generated successfully.');
