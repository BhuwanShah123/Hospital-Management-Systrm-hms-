import React, { useEffect, useState, useMemo } from 'react';
import api from '../api';
import { toast } from 'react-toastify';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    qualification: '',
    experience: '',
    age: ''
  });
  const [editId, setEditId] = useState(null);
  const token = localStorage.getItem('token');
  const storedRole = localStorage.getItem('role');
  const role = storedRole === 'undefined' || !storedRole ? 'Admin' : storedRole;

  const fetchData = async () => {
    try {
      const dRes = await api.get('/doctors');
      setDoctors(dRes.data);
      const depRes = await api.get('/departments');
      setDepartments(depRes.data);
    } catch (err) {
      toast.error('Failed to load clinical registry');
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filteredDoctors = useMemo(() => {
    return doctors.filter(doc =>
      doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.qualification.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.department?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [doctors, searchQuery]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/doctors/${editId}`, formData);
        toast.success('Doctor data synchronized');
      } else {
        await api.post('/doctors', formData);
        toast.success('Doctor registered successfully');
      }
      fetchData();
      setIsModalOpen(false);
      setEditId(null);
      setFormData({ name: '', email: '', phone: '', department: '', qualification: '', experience: '', age: '' });
    } catch (err) {
      toast.error('Registry update failed');
    }
  };

  const handleEdit = (doc) => {
    setFormData({
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      department: doc.department?._id || '',
      qualification: doc.qualification,
      experience: doc.experience,
      age: doc.age || ''
    });
    setEditId(doc._id);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Retire this practitioner from registry?')) {
      try {
        await api.delete(`/doctors/${id}`);
        toast.success('Record decommissioned');
        fetchData();
      } catch (err) {
        toast.error('Protocol violation');
      }
    }
  };

  return (
    <div className="space-y-10 animate-fade-in relative">
      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl p-10 border border-gray-100 animate-slide-up max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">{editId ? 'Adjust Specialist' : 'Specialist Onboarding'}</h2>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Doctor Personnel Entry</p>
              </div>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setEditId(null);
                  setFormData({ name: '', email: '', phone: '', department: '', qualification: '', experience: '', age: '' });
                }}
                className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 hover:text-red-500 transition-all"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Full Name</label>
                  <input
                    type="text"
                    placeholder="Dr. John Doe"
                    required
                    className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Email</label>
                  <input
                    type="email"
                    placeholder="hospital@access.com"
                    required
                    className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Department</label>
                  <select
                    className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  >
                    <option value="">Select Department</option>
                    {departments.map(dep => (
                      <option key={dep._id} value={dep._id}>{dep.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Contact</label>
                  <input
                    type="text"
                    placeholder="+977 XXXXXXXXXX"
                    required
                    className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Qualification</label>
                  <input
                    type="text"
                    placeholder="e.g. MBBS, MD (Harvard) ,Phd,DO"
                    required
                    className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                    value={formData.qualification}
                    onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Age</label>
                  <input
                    type="number"
                    placeholder="Age"
                    required
                    className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Experience (Years)</label>
                  <input
                    type="number"
                    placeholder="0"
                    required
                    className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                    value={formData.experience}
                    onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                  />
                </div>
              </div>

              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-blue-500/20 uppercase tracking-widest text-xs italic mt-4 transition-all hover:scale-[1.02]">
                {editId ? 'Verify System Update' : 'Admit To Personnel Registry'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic flex items-center gap-3">
            <span className="text-blue-600 text-3xl">👨‍⚕️</span> Doctor Management
          </h1>
          <p className="text-xs font-black text-gray-500 uppercase tracking-[0.5em]">Doctor Management Archives</p>
        </div>
        {role === 'Admin' && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-black px-8 py-4 rounded-2xl shadow-xl shadow-blue-500/20 uppercase tracking-widest text-xs italic flex items-center gap-3 transition-all hover:scale-105"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg>
            New Doctor
          </button>
        )}
      </div>

      {/* Table Area */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-gray-50">
        <div className="p-8 border-b border-gray-100 bg-gray-50/20 flex flex-col md:flex-row justify-between items-center gap-6">
          <h2 className="text-xs font-black text-gray-500 uppercase tracking-[0.4em] italic">Doctor Personnel Data</h2>
          <div className="relative">
            <input
              type="text"
              placeholder="Find Specialist or division..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white border border-gray-200 rounded-xl px-12 py-3 text-xs font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none w-80 shadow-inner"
            />
            <svg className="w-5 h-5 absolute left-4 top-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-100/80 text-[11px] font-black uppercase tracking-[0.2em] text-gray-600">
                <th className="px-8 py-6">Doctor Identity</th>
                <th className="px-8 py-6">Department</th>
                <th className="px-8 py-6">Age</th>
                <th className="px-8 py-6">Experience</th>
                <th className="px-8 py-6">Qualification</th>
                {role === 'Admin' && <th className="px-8 py-6 text-right">Operations</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredDoctors.length > 0 ? (
                filteredDoctors.map(doc => (
                  <tr key={doc._id} className="hover:bg-blue-50/30 transition-all border-l-4 border-transparent hover:border-blue-500 group">
                    <td className="px-8 py-8">
                      <div className="flex flex-col gap-1">
                        <span className="font-black text-gray-900 italic text-xl tracking-tighter group-hover:text-blue-700 transition-colors uppercase">
                          {doc.name}
                        </span>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest font-mono">
                          SYS_ID: {doc._id.slice(-6).toUpperCase()}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-8">
                      {doc.department?.name ? (
                        <span className="bg-blue-50 text-blue-600 px-4 py-1.5 rounded-full text-[10px] font-black border border-blue-100 italic uppercase">
                          {doc.department.name}
                        </span>
                      ) : (
                        <span className="bg-gray-50 text-gray-400 px-4 py-1.5 rounded-full text-[10px] font-black border border-gray-100 italic uppercase">
                          General
                        </span>
                      )}
                    </td>
                    <td className="px-8 py-8 text-center">
                      <div className="flex flex-col">
                        <span className="font-black text-gray-900 text-sm italic">
                          {doc.age || 'N/A'}
                        </span>
                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-1">Personnel Age</span>
                      </div>
                    </td>
                    <td className="px-8 py-8 text-center">
                      <div className="flex flex-col">
                        <span className="font-black text-gray-900 text-sm italic">
                          {doc.experience || '0'}
                        </span>
                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-1">Years</span>
                      </div>
                    </td>
                    <td className="px-8 py-8">
                      <div className="flex flex-col">
                        <span className="font-black text-gray-900 text-sm italic underline decoration-blue-100 underline-offset-4 decoration-2 uppercase">
                          {doc.qualification || 'Verified'}
                        </span>
                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-1">Credentialed</span>
                      </div>
                    </td>
                    {role === 'Admin' && (
                      <td className="px-8 py-8 text-right">
                        <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleEdit(doc)} className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-blue-100">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                          </button>
                          <button onClick={() => handleDelete(doc._id)} className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm border border-red-100">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-8 py-32 text-center text-gray-300 font-black italic uppercase tracking-[0.5em]">No practitioners matching criteria</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="p-8 border-t border-gray-100 bg-gray-50/50 flex justify-between items-center text-[10px] font-black text-gray-600 uppercase tracking-widest italic">
          <div>Registry Status: {filteredDoctors.length} Specialists Discovered</div>
        </div>
      </div>
    </div>
  );
};

export default Doctors;