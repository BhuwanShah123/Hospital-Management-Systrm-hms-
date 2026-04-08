import React, { useEffect, useState, useMemo } from 'react';
import api from '../api';
import { toast } from 'react-toastify';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ patientName: '', patientPhone: '', department: '', doctor: '', date: '' });
  const [editId, setEditId] = useState(null);
  const token = localStorage.getItem('token');
  const storedRole = localStorage.getItem('role');
  const role = storedRole === 'undefined' || !storedRole ? 'Admin' : storedRole;

  const fetchData = async () => {
    try {
      const aRes = await api.get('/appointments');
      setAppointments(aRes.data);
      const dRes = await api.get('/doctors');
      setDoctors(dRes.data);
      const depRes = await api.get('/departments');
      setDepartments(depRes.data);
    } catch (err) {
      toast.error('Failed to load scheduling data');
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filteredAppointments = useMemo(() => {
    return appointments.filter(a =>
      a.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.doctor?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [appointments, searchQuery]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.patientName.trim()) { toast.error('Please enter patient name'); return; }
    if (!formData.patientPhone.trim()) { toast.error('Please enter contact number'); return; }
    if (!formData.department) { toast.error('Please select a department'); return; }
    if (!formData.doctor) { toast.error('Please select a doctor'); return; }
    if (!formData.date) { toast.error('Please select an appointment date and time'); return; }
    try {
      if (editId) {
        await api.put(`/appointments/${editId}`, formData);
        toast.success('Appointment updated successfully');
      } else {
        await api.post('/appointments', formData);
        toast.success('Appointment booked successfully');
      }
      fetchData();
      setIsModalOpen(false);
      setEditId(null);
      setFormData({ patientName: '', patientPhone: '', department: '', doctor: '', date: '' });
    } catch (err) {
      toast.error('Scheduling conflict detected');
    }
  };

  const handleEdit = (apt) => {
    setFormData({
      patientName: apt.patientName,
      patientPhone: apt.patientPhone,
      department: apt.department?._id || (typeof apt.department === 'string' ? apt.department : ''),
      doctor: apt.doctor?._id || (typeof apt.doctor === 'string' ? apt.doctor : ''),
      date: apt.date ? apt.date.split('.')[0] : ''
    });
    setEditId(apt._id);
    setIsModalOpen(true);
  };
  const handleDelete = async (id) => {
    if (window.confirm('Remove this appointment record permanently?')) {
      try {
        await api.delete(`/appointments/${id}`);
        toast.success('Record purged');
        fetchData();
      } catch (err) {
        toast.error('Deletion failed');
      }
    }
  };

  return (
    <div className="space-y-10 animate-fade-in relative">
      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl p-10 border border-gray-100 animate-slide-up">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">{editId ? 'Adjust Appointment' : 'Appointment Booking'}</h2>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">{editId ? 'System Synchronisation' : 'Appointment Scheduling'}</p>
              </div>
              <button onClick={() => { setIsModalOpen(false); setEditId(null); setFormData({ patientName: '', patientPhone: '', department: '', doctor: '', date: '' }); }} className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 hover:text-red-500 transition-all">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Patient Identity</label>
                <input
                  type="text"
                  placeholder="Full Name"
                  className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                  value={formData.patientName}
                  onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Contact Number</label>
                <input
                  type="text"
                  placeholder="+977 XXXXXXXXXX"
                  className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                  value={formData.patientPhone}
                  onChange={(e) => setFormData({ ...formData, patientPhone: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Specialized Department</label>
                  <select
                    className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value, doctor: '' })}
                  >
                    <option value="">Select Department</option>
                    {departments.map(dep => (
                      <option key={dep._id} value={dep._id}>{dep.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Doctor</label>
                  <select
                    className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                    value={formData.doctor}
                    onChange={(e) => setFormData({ ...formData, doctor: e.target.value })}
                  >
                    <option value="">Select Doctor</option>
                    {doctors
                      .filter(d => !formData.department || d.department?._id === formData.department)
                      .map(d => (
                        <option key={d._id} value={d._id}>DR. {d.name.toUpperCase()}</option>
                      ))
                    }
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Appointment Date & Time</label>
                <input
                  type="datetime-local"
                  className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-blue-500/20 uppercase tracking-widest text-xs italic mt-4 transition-all hover:scale-[1.02]">
                {editId ? 'Verify System Adjustment' : 'Submit Appointment'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic flex items-center gap-3">
            <span className="text-blue-600 text-3xl">📅</span> Appointments
          </h1>
          <p className="text-xs font-black text-gray-500 uppercase tracking-[0.5em]">Appointment Management</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-black px-8 py-4 rounded-2xl shadow-xl shadow-blue-500/20 uppercase tracking-widest text-xs italic flex items-center gap-3 transition-all hover:scale-105"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg>
          New Booking
        </button>
      </div>

      {/* Table Area */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-gray-50">
        <div className="p-8 border-b border-gray-100 bg-gray-50/20 flex flex-col md:flex-row justify-between items-center gap-6">
          <h2 className="text-xs font-black text-gray-500 uppercase tracking-[0.4em] italic">Appointment List</h2>
          <div className="relative">
            <input
              type="text"
              placeholder="Find Patient or Physician..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white border border-gray-200 rounded-xl px-12 py-3 text-xs font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none w-80 shadow-inner"
            />
            <svg className="w-5 h-5 absolute left-4 top-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-100/80 text-[11px] font-black uppercase tracking-[0.2em] text-gray-600">
                <th className="px-8 py-6">Patient Identity</th>
                <th className="px-8 py-6">Doctor</th>
                <th className="px-8 py-6">Appointment Date & Time</th>
                <th className="px-8 py-6 text-center">Department</th>
                {role === 'Admin' && <th className="px-8 py-6 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredAppointments.length > 0 ? (
                filteredAppointments.map(a => (
                  <tr key={a._id} className="hover:bg-blue-50/30 transition-all border-l-4 border-transparent hover:border-blue-500 group">
                    <td className="px-8 py-8">
                      <div className="flex flex-col gap-1">
                        <span className="font-black text-gray-900 italic text-lg tracking-tighter underline decoration-blue-200 underline-offset-4 decoration-2">
                          {a.patientName}
                        </span>
                        <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest font-mono">
                          TEL: {a.patientPhone}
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
                            {a.doctor?.name || 'TRAUMA TEAM'}
                          </span>
                          <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest">{a.doctor?.qualification || 'General'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-8">
                      <div className="flex flex-col">
                        <span className="font-black text-gray-900 text-sm font-mono tracking-tight">
                          {new Date(a.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                        </span>
                        <span className="text-xs font-black text-blue-600 italic">
                          {new Date(a.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-8 text-center font-black text-gray-500 uppercase text-[10px] italic">
                      <div className="flex flex-col">
                        <span>
                          {a.department?.name || 
                           a.doctor?.department?.name || 
                           (typeof a.doctor?.department === 'string' ? 'REF_ERROR' : null) ||
                           'GEN. OPD'}
                        </span>
                        {!a.department?.name && (
                          <span className="text-[7px] opacity-10 font-mono tracking-tighter">
                            ID: {a.department?.slice?.(-5) || a.doctor?.department?.slice?.(-5) || 'NO_LINK'}
                          </span>
                        )}
                      </div>
                    </td>
                    {role === 'Admin' && (
                      <td className="px-8 py-8 text-right">
                        <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleEdit(a)} className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-blue-100" title="Edit">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                          </button>
                          <button onClick={() => handleDelete(a._id)} className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm border border-red-100" title="Delete">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-8 py-32 text-center text-gray-300 font-black italic uppercase tracking-[0.5em]">No Appointment found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="p-8 border-t border-gray-100 bg-gray-50/50 flex justify-between items-center text-[10px] font-black text-gray-600 uppercase tracking-widest italic">
          <div>System Registry: {filteredAppointments.length} Bookings Detected</div>
          <div className="flex gap-4 items-center">
            <span className="text-[10px] font-black text-gray-600 uppercase italic">Archiving active...</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Appointments;