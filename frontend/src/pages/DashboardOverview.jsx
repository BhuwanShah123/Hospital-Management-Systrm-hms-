import React, { useEffect, useState } from 'react';
import api from '../api';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const DashboardOverview = () => {
  const [stats, setStats] = useState({
    doctorsCount: 0,
    patientsCount: 0,
    departmentsCount: 0,
    appointmentsCount: 0,
    medicinesCount: 0,

    laboratoristsCount: 0,
    nursesCount: 0, 
    donorsCount: 0,
    bedAllotmentsCount: 0,
    medicalstaffCount: 0,
    recentAppointments: [],
    recentPatients: []
  });

  const navigate = useNavigate();
  const storedRole = localStorage.getItem('role');
  const role = storedRole === 'undefined' || !storedRole ? 'Admin' : storedRole;

  const fetchStats = async () => {
    try {
      const res = await api.get('/dashboard');
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleDeleteAppointment = async (id) => {
    if (window.confirm('Remove this appointment record permanently?')) {
      try {
        await api.delete(`/appointments/${id}`);
        toast.success('Appointment purged');
        fetchStats();
      } catch (err) {
        toast.error('Deletion failed');
      }
    }
  };

  const handleDeletePatient = async (id) => {
    if (window.confirm('Remove this patient record?')) {
      try {
        await api.delete(`/patients/${id}`);
        toast.success('Patient record removed');
        fetchStats();
      } catch (err) {
        toast.error('Deletion failed');
      }
    }
  };

  const statCards = [
    { label: ' Patients', count: stats.patientsCount, color: 'from-blue-600 to-indigo-700', icon: '👤', shadow: 'shadow-blue-500/20' },
    { label: 'Doctors', count: stats.doctorsCount, color: 'from-red-500 to-emerald-600', icon: '👨‍⚕️', shadow: 'shadow- red-500/20' },
    { label: 'Medical Staff', count: stats.medicalstaffCount, color: 'from-cyan-500 to-blue-500', icon: '👩‍⚕️', shadow: 'shadow-cyan-500/20' },

    { label: 'Blood Bank', count: stats.donorsCount, color: 'from-red-600 to-red-800', icon: '🩸', shadow: 'shadow-red-500/20' },
    { label: 'Appointments', count: stats.appointmentsCount, color: 'from-violet-600 to-purple-700', icon: '📅', shadow: 'shadow-violet-500/20' },
    { label: 'Departments', count: stats.departmentsCount, color: 'from-blue-800 to-slate-900', icon: '🏥', shadow: 'shadow-slate-500/20' },
    { label: 'Beds Allotments', count: stats.bedAllotmentsCount, color: 'from-orange-500 to-amber-600', icon: '🛏️', shadow: 'shadow-orange-500/20' },
  ];

  return (
    <div className="space-y-12 animate-fade-in">
      {/* System Status Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-5xl font-black text-gray-900 tracking-tighter uppercase italic flex items-center gap-4">
            <span className="w-4 h-12 bg-blue-600 rounded-full"></span>
            Hospital Overview
          </h1>
          <p className="text-xs font-black text-gray-400 uppercase tracking-[0.6em] ml-1">Live   Status</p>
        </div>
        <div className="flex items-center gap-4 bg-white px-8 py-4 rounded-[2rem] shadow-2xl border border-gray-50 group transition-all hover:bg-blue-600 cursor-help">
          <div className="w-4 h-4 bg-green-500 rounded-full animate-pulse group-hover:bg-white transition-colors"></div>
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 group-hover:text-white transition-colors">System Status: Online</span>
        </div>
      </div>

      {/* 8 Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {statCards.map((item, idx) => (
          <div key={idx} className={`bg-gradient-to-br ${item.color} text-white p-8 rounded-[3rem] ${item.shadow} shadow-2xl hover:scale-105 transition-all duration-500 relative overflow-hidden group cursor-default`}>
            <div className="absolute -right-6 -top-6 text-9xl opacity-10 group-hover:scale-150 transition-transform duration-700 pointer-events-none">{item.icon}</div>
            <div className="relative z-10 flex flex-col gap-4">
              <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-3xl shadow-inner border border-white/20">{item.icon}</div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-1">{item.label}</span>
                <span className="text-4xl font-black italic tracking-tighter">{item.count || 0}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Area: Table & Graph */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-4">
        {/* Recent Appointments Table (Left 2/3) */}
        <div className="lg:col-span-2 bg-white rounded-[4rem] shadow-2xl overflow-hidden border border-gray-50 flex flex-col group">
          <div className="px-12 py-10 border-b border-gray-50 flex justify-between items-center bg-gray-50/20">
            <div className="flex items-center gap-4">
              <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce"></div>
              <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">Appointments Stream</h2>
            </div>
            <Link to="/appointments" className="text-[10px] font-black uppercase text-blue-600 hover:tracking-[0.3em] transition-all bg-blue-50 px-6 py-2 rounded-full border border-blue-100 italic">Access Archives →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-100/80 text-[11px] font-black uppercase tracking-[0.2em] text-gray-600">
                <tr>
                  <th className="px-8 py-6">Patient Identity</th>
                  <th className="px-8 py-6">Doctor</th>
                  <th className="px-8 py-6">Appointment Date & Time</th>
                  <th className="px-8 py-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {stats.recentAppointments?.length > 0 ? (
                  stats.recentAppointments.map((apt) => (
                    <tr key={apt._id} className="hover:bg-blue-50/30 transition-all border-l-4 border-transparent hover:border-blue-500 group">
                      <td className="px-8 py-8">
                        <div className="flex flex-col gap-1">
                          <span className="font-black text-gray-900 italic text-lg tracking-tighter underline decoration-blue-200 underline-offset-4 decoration-2">
                            {apt.patientName}
                          </span>
                          <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest font-mono">
                            TEL: {apt.patientPhone || 'NOT PROVIDED'}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-8">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-xs font-black text-blue-600 italic border border-blue-100">
                            DR
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-black text-gray-700 uppercase italic tracking-tighter">
                              {apt.doctor?.name || 'TRAUMA TEAM'}
                            </span>
                            <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest">
                              {apt.doctor?.qualification || apt.department?.name || 'General Specialist'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-8">
                        <div className="flex flex-col">
                          <span className="font-black text-gray-900 text-sm font-mono tracking-tight">
                            {new Date(apt.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                          </span>
                          <span className="text-xs font-black text-blue-600 italic">
                            {new Date(apt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-8 text-right">
                        <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => navigate('/appointments')} className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-blue-100" title="Edit">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                          </button>
                          {role === 'Admin' && (
                            <button onClick={() => handleDeleteAppointment(apt._id)} className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm border border-red-100" title="Delete">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-8 py-32 text-center text-gray-300 font-black italic uppercase tracking-[0.5em] text-xs">Waiting for live data transmission...</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Patient Activity Graph (Right 1/3) */}
        <div className="bg-white rounded-[4rem] shadow-2xl p-12 border border-gray-50 flex flex-col group transition-all hover:border-blue-100">
          <div className="flex flex-col gap-2 mb-12">
            <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">Intake Analytics</h2>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">7-Day Flux Cycle</p>
          </div>
          <div className="flex-1 h-96 border-b-8 border-l-8 border-gray-50 bg-gray-50/20 rounded-[2.5rem] relative overflow-hidden p-0">
            {/* SVG Graph */}
            <svg className="w-full h-full" viewBox="0 0 700 400" preserveAspectRatio="none">
              <defs>
                <linearGradient id="graphGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              {[1, 2, 3, 4].map(i => (
                <line key={i} x1="0" y1={i * 100} x2="700" y2={i * 100} stroke="#e5e7eb" strokeWidth="1" />
              ))}

              {/* Area */}
              <path
                d="M 0 400 L 0 100 C 100 100 150 200 200 150 S 300 20 400 100 S 500 250 600 180 L 700 100 L 700 400 Z"
                fill="url(#graphGradient)"
                className="animate-pulse"
              />

              {/* Smooth Line */}
              <path
                d="M 0 100 C 100 100 150 200 200 150 S 300 20 400 100 S 500 250 600 180 L 700 100"
                fill="none"
                stroke="#3b82f6"
                strokeWidth="6"
                strokeLinecap="round"
                className="drop-shadow-lg"
              />

              {/* Data Points */}
              <circle cx="100" cy="110" r="8" fill="#3b82f6" className="animate-bounce" />
              <circle cx="350" cy="60" r="8" fill="#3b82f6" className="animate-bounce-slow" />
              <circle cx="580" cy="185" r="8" fill="#3b82f6" className="animate-bounce" />
            </svg>

            {/* Float Labels */}
            <div className="absolute inset-0 flex justify-between items-end p-8 pointer-events-none">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
                <span key={i} className="text-[10px] font-black text-gray-400 uppercase tracking-tighter italic">{day}</span>
              ))}
            </div>
          </div>
          <div className="mt-12 p-8 bg-blue-50/30 rounded-[2.5rem] border border-blue-100/30 flex flex-col gap-4">
            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
              <span className="text-gray-400 italic">Total Patients:</span>
              <span className="text-blue-600 font-black text-xs">{stats.patientsCount || 0}</span>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 w-[85%] animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Patient Entry Stream Table */}
      <div className="bg-white rounded-[4rem] shadow-2xl overflow-hidden border border-gray-50 flex flex-col group mt-12">
        <div className="px-12 py-10 border-b border-gray-50 flex justify-between items-center bg-gray-50/20">
          <div className="flex items-center gap-4">
            <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce"></div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">Patient Entry Stream</h2>
          </div>
          <Link to="/patients" className="text-[10px] font-black uppercase text-blue-600 hover:tracking-[0.3em] transition-all bg-blue-50 px-6 py-2 rounded-full border border-blue-100 italic">Access Patients →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-100/80 text-[11px] font-black uppercase tracking-[0.2em] text-gray-600">
              <tr>
                <th className="px-8 py-6">Patient Identity</th>
                <th className="px-8 py-6">Attending Physician</th>
                <th className="px-8 py-6">Admission Date</th>
                <th className="px-8 py-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {Array.isArray(stats.recentPatients) && stats.recentPatients.length > 0 ? (
                stats.recentPatients.map((patient, pIdx) => (
                  <tr key={patient._id || pIdx} className="hover:bg-blue-50/30 transition-all border-l-4 border-transparent hover:border-blue-600 group/row group">
                    <td className="px-8 py-8">
                      <Link to="/patients" className="flex flex-col group/link">
                        <span className="font-black text-gray-900 italic text-xl tracking-tight uppercase underline decoration-blue-100 underline-offset-8 group-hover/link:text-blue-600 transition-colors">
                          {patient.name || 'Anonymous Patient'}
                        </span>
                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-2 group-hover/link:text-blue-400">
                          ID: {patient._id ? patient._id.slice(-6).toUpperCase() : 'N/A'}
                        </span>
                      </Link>
                    </td>
                    <td className="px-8 py-8">
                      <div className="flex flex-col">
                        <span className="text-gray-900 font-bold italic tracking-tighter uppercase">
                          DR. {patient.assignedDoctor?.name || 'UNASSIGNED'}
                        </span>
                        <span className="text-[9px] font-black text-blue-400 uppercase tracking-widest mt-1">Diagnosis Record</span>
                      </div>
                    </td>
                    <td className="px-8 py-8">
                      <div className="flex flex-col">
                        <span className="text-xs font-black text-gray-700 font-mono italic">
                          {patient.admissionDate ? new Date(patient.admissionDate).toLocaleDateString() : 'N/A'}
                        </span>
                        <span className="text-[9px] font-black text-gray-300 uppercase mt-1">Clock Sync</span>
                      </div>
                    </td>
                    <td className="px-8 py-8 text-right">
                      <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => navigate('/patients')} className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-blue-100" title="Edit">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                        </button>
                        {role === 'Admin' && (
                          <button onClick={() => handleDeletePatient(patient._id)} className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm border border-red-100" title="Delete">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-8 py-32 text-center text-gray-300 font-black italic uppercase tracking-[0.5em] text-xs">
                    No active patient data stream found in system...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;