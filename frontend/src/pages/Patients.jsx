import React, { useEffect, useState, useMemo } from 'react';
import api from '../api';
import { toast } from 'react-toastify';

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '', age: '', gender: '', email: '', phone: '', address: '', guardianName: '', disease: '', assignedDoctor: '', status: ''
  });
  const [editId, setEditId] = useState(null);
  const token = localStorage.getItem('token');
  const storedRole = localStorage.getItem('role');
  const role = storedRole === 'undefined' || !storedRole ? 'Admin' : storedRole;

  const fetchData = async () => {
    try {
      const pRes = await api.get('/patients');
      setPatients(pRes.data);
      const dRes = await api.get('/doctors');
      setDoctors(dRes.data);
    } catch (err) {
      toast.error('Failed to load system data');
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filteredPatients = useMemo(() => {
    return patients.filter(p =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.disease.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p._id.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [patients, searchQuery]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/patients/${editId}`, formData);
        toast.success('Record updated');
      } else {
        await api.post('/patients', formData);
        toast.success('Patient admitted');
      }
      fetchData();
      setIsModalOpen(false);
      setEditId(null);
      setFormData({ name: '', age: '', gender: '', email: '', phone: '', address: '', guardianName: '', disease: '', assignedDoctor: '', status: '' });
    } catch (err) {
      toast.error('Operation failed');
    }
  };

  const handleEdit = (p) => {
    setFormData({
      name: p.name,
      age: p.age,
      gender: p.gender,
      email: p.email || '',
      phone: p.phone,
      address: p.address,
      guardianName: p.guardianName || '',
      disease: p.disease,
      assignedDoctor: p.assignedDoctor?._id || '',
      status: p.status || ''
    });
    setEditId(p._id);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete patient record?')) {
      try {
        await api.delete(`/patients/${id}`);
        toast.success('Record deleted');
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
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl p-10 border border-gray-100 animate-slide-up max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">{editId ? 'Adjust Admission' : 'Patient Admission'}</h2>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Patient Care Protol</p>
              </div>
              <button onClick={() => { setIsModalOpen(false); setEditId(null); setFormData({ name: '', age: '', gender: '', email: '', phone: '', address: '', guardianName: '', disease: '', assignedDoctor: '', status: '' }); }} className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 hover:text-red-500 transition-all">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Row 1: Name & Age */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Full Name</label>
                  <input
                    type="text"
                    placeholder="Full Name"
                    required
                    className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Age (Years)</label>
                  <input
                    type="number"
                    placeholder="0"
                    required
                    className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  />
                </div>
              </div>

              {/* Row 2: Gender & Email */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Gender</label>
                  <select
                    className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    required
                  >
                    <option value="">Select Gender</option>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="patient@example.com"
                    required
                    className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>

              {/* Row 3: Contact & Guardian */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Contact Number</label>
                  <input
                    type="text"
                    placeholder="+977 XXXXXXXXXX"
                    required
                    className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Guardian Number</label>
                  <input
                    type="text"
                    placeholder="Emergency contact"
                    required
                    className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                    value={formData.guardianName}
                    onChange={(e) => setFormData({ ...formData, guardianName: e.target.value })}
                  />
                </div>
              </div>

              {/* Row 4: Address */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Residential Address</label>
                <input
                  type="text"
                  placeholder="Full address..."
                  required
                  className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>

              {/* Row 5: Diagnosis & Doctor */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Admitting Diagnosis</label>
                  <input
                    type="text"
                    placeholder="Primary symptoms..."
                    required
                    className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                    value={formData.disease}
                    onChange={(e) => setFormData({ ...formData, disease: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Attending Doctor</label>
                  <select
                    className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                    value={formData.assignedDoctor}
                    onChange={(e) => setFormData({ ...formData, assignedDoctor: e.target.value })}
                    required
                  >
                    <option value="">Select Doctor</option>
                    {doctors.map(d => <option key={d._id} value={d._id}>DR. {d.name.toUpperCase()}</option>)}
                  </select>
                </div>
              </div>

              {/* Row 6: Status */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Admission Status</label>
                <select
                  className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  required
                >
                  <option value="">Select Status</option>
                  <option value="Admitted">Admitted</option>
                  <option value="Discharged">Discharged</option>
                </select>
              </div>

              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-blue-500/20 uppercase tracking-widest text-xs italic mt-4 transition-all hover:scale-[1.02]">
                {editId ? 'Verify System Update' : 'Admit Patient To Node'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic flex items-center gap-3">
            <span className="text-blue-600 text-3xl">👤</span> Patient Registry
          </h1>
          <p className="text-xs font-black text-gray-500 uppercase tracking-[0.5em]">Patient Care Archives</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-black px-8 py-4 rounded-2xl shadow-xl shadow-blue-500/20 uppercase tracking-widest text-xs italic flex items-center gap-3 transition-all hover:scale-105"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg>
          New Admission
        </button>
      </div>

      {/* Table Area */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-gray-50">
        <div className="p-8 border-b border-gray-100 bg-gray-50/20 flex flex-col md:flex-row justify-between items-center gap-6">
          <h2 className="text-xs font-black text-gray-500 uppercase tracking-[0.4em] italic">Patient Care List</h2>
          <div className="relative">
            <input
              type="text"
              placeholder="Find Patient "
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
                <th className="px-8 py-6">Patient Identity</th>
                <th className="px-8 py-6">Age</th>
                <th className="px-8 py-6">Gender</th>
                <th className="px-8 py-6">Address</th>
                <th className="px-8 py-6">Contact Details</th>
                <th className="px-8 py-6">Disease</th>
                <th className="px-8 py-6">Guardian Number</th>
                <th className="px-8 py-6">Attending Doctor</th>
                <th className="px-8 py-6">Status</th>
                <th className="px-8 py-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredPatients.length > 0 ? (
                filteredPatients.map(p => (
                  <tr key={p._id} className="hover:bg-blue-50/30 transition-all border-l-4 border-transparent hover:border-blue-500 group">
                    <td className="px-8 py-8">
                      <div className="flex flex-col gap-1">
                        <span className="font-black text-gray-900 italic text-xl tracking-tighter group-hover:text-blue-700 transition-colors">
                          {p.name}
                        </span>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest font-mono">
                          UUID: {p._id.slice(-8).toUpperCase()}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-8 text-sm font-bold text-gray-700">{p.age}</td>
                    <td className="px-8 py-8 text-xs font-black text-blue-600 uppercase italic">{p.gender}</td>
                    <td className="px-8 py-8 text-xs font-bold text-gray-500 max-w-[150px] truncate">{p.address}</td>
                    <td className="px-8 py-8">
                      <div className="flex flex-col">
                        <span className="text-xs font-mono font-bold text-gray-700">{p.phone}</span>
                        <span className="text-[10px] font-bold text-blue-500 underline">{p.email}</span>
                      </div>
                    </td>
                    <td className="px-8 py-8">
                      <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter italic border border-blue-100">
                        {p.disease}
                      </span>
                    </td>
                    <td className="px-8 py-8 text-xs font-bold text-gray-600 uppercase italic">{p.guardianName}</td>

                    <td className="px-8 py-8">
                      {p.assignedDoctor?.name ? (
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-[10px] font-black text-blue-600 italic border border-blue-100">
                            DR
                          </div>
                          <span className="text-xs font-black text-gray-700 uppercase italic tracking-tighter">
                            {p.assignedDoctor.name}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[10px] text-gray-300 italic">No Doctor</span>
                      )}
                    </td>
                    <td className="px-8 py-8 text-center">
                      <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${p.status === 'Admitted' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'
                        }`}>
                        {p.status || 'Admitted'}
                      </span>
                    </td>
                    <td className="px-8 py-8 text-right" >
                      <div className="flex justify-end gap-3 transition-opacity">
                        <button onClick={() => handleEdit(p)} className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-blue-100">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                        </button>
                        <button onClick={() => handleDelete(p._id)} className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm border border-red-100">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" className="px-8 py-32 text-center text-gray-300 font-black italic uppercase tracking-[0.5em]">Inventory empty: waiting for admission...</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="p-8 border-t border-gray-100 bg-gray-50/50 flex justify-between items-center text-[10px] font-black text-gray-600 uppercase tracking-widest italic">
          <div>Registry Status: {filteredPatients.length} Patients Indexed</div>
          <div className="flex gap-4 items-center">
            <div className="h-1.5 w-32 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 w-[65%]"></div>
            </div>
            <span className="text-[10px] font-black text-blue-600 uppercase">Live Data</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Patients;