import React, { useState, useMemo, useEffect } from 'react';
import api from '../api';
import { toast } from 'react-toastify';

const MedicalStaff = () => {
    const [staffList, setStaffList] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newStaff, setNewStaff] = useState({
        name: '',
        roleType: '',
        contact: '',
        specialization: '',
        department: ''
    });
    const [editId, setEditId] = useState(null);
    const token = localStorage.getItem('token');

    const fetchData = async () => {
        try {
            const [sRes, dRes] = await Promise.all([
                api.get('/staff?role=Medical Staff'),
                api.get('/departments')
            ]);
            setStaffList(sRes.data);
            setDepartments(dRes.data);
        } catch (err) {
            toast.error('Failed to load portal data');
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredStaff = useMemo(() => {
        return staffList.filter(s =>
            s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s._id.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [staffList, searchQuery]);

    const stats = useMemo(() => ({
        total: staffList.length,
        nurses: staffList.filter(s => s.roleType === 'Nurse').length,
        technicians: staffList.filter(s => s.roleType === 'Technician').length,
        onDuty: staffList.filter(s => s.status === 'On Duty').length
    }), [staffList]);

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...newStaff,
                role: 'Medical Staff',
                email: editId ? undefined : `${newStaff.name.replace(/\s+/g, '.').toLowerCase()}-${Math.random().toString(36).slice(-4)}@hospital.com`,
                phone: newStaff.contact,
                department: newStaff.department || null
            };

            if (editId) {
                await api.put(`/staff/${editId}`, payload);
                toast.success('Member record updated');
            } else {
                await api.post('/staff', payload);
                toast.success('Medical staff member recorded');
            }
            fetchData();
            closeModal();
        } catch (err) {
            console.error('Operation error:', err.response?.data);
            const errorMsg = err.response?.data?.message || err.response?.data?.error || 'Operation failed';
            toast.error(errorMsg);
        }
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditId(null);
        setNewStaff({
            name: '',
            roleType: '',
            contact: '',
            specialization: '',
            department: ''
        });
    };

    const handleEdit = (s) => {
        setNewStaff({
            name: s.name,
            roleType: s.roleType || '',
            contact: s.phone || s.contact || '',
            specialization: s.specialization || '',
            department: s.department?._id || s.department || ''
        });
        setEditId(s._id);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Remove this member from clinical rolls?')) {
            try {
                await api.delete(`/staff/${id}`);
                toast.success('Member removed');
                fetchData();
            } catch (err) {
                toast.error('Removal failed');
            }
        }
    };

    return (
        <div className="space-y-10 animate-fade-in relative">
            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-md z-[100] flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-lg rounded-[3.5rem] shadow-2xl p-12 border border-gray-100 animate-slide-up">
                        <div className="flex justify-between items-center mb-10">
                            <div>
                                <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase italic">{editId ? 'Revise Profile' : 'Enroll Personnel'}</h2>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Medical Directory Sync</p>
                            </div>
                            <button onClick={closeModal} className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-300 hover:text-red-500 transition-all hover:rotate-90">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
                            </button>
                        </div>
                        <form onSubmit={handleAdd} className="space-y-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Full Name</label>
                                <input required className="w-full bg-gray-50 border-gray-100 p-5 rounded-2xl border font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono" value={newStaff.name} onChange={e => setNewStaff({ ...newStaff, name: e.target.value })} placeholder="E.G. JANE DOE" />
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Classification</label>
                                    <select required className="w-full bg-gray-50 border-gray-100 p-5 rounded-2xl border font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 transition-all appearance-none" value={newStaff.roleType} onChange={e => setNewStaff({ ...newStaff, roleType: e.target.value })}>
                                        <option value="">Select Option</option>
                                        <option>Nurse</option>
                                        <option>Technician</option>
                                        <option>Assistant</option>
                                        <option>Paramedic</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Contact Number</label>
                                    <input required className="w-full bg-gray-50 border-gray-100 p-5 rounded-2xl border font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono" value={newStaff.contact} onChange={e => setNewStaff({ ...newStaff, contact: e.target.value })} placeholder="+977 XXXXXXXXXX" />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Clinical Unit</label>
                                    <select className="w-full bg-gray-50 border-gray-100 p-5 rounded-2xl border font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 transition-all appearance-none" value={newStaff.department} onChange={e => setNewStaff({ ...newStaff, department: e.target.value })}>
                                        <option value="">General OPD</option>
                                        {departments.map(d => (
                                            <option key={d._id} value={d._id}>{d.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Specialized Focus</label>
                                    <input className="w-full bg-gray-50 border-gray-100 p-5 rounded-2xl border font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono" value={newStaff.specialization} onChange={e => setNewStaff({ ...newStaff, specialization: e.target.value })} placeholder="E.G. SURGERY / ICU" />
                                </div>
                            </div>
                            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-6 rounded-3xl shadow-2xl shadow-blue-500/30 uppercase tracking-[0.2em] text-xs italic mt-4 transition-all hover:scale-[1.02] active:scale-95">
                                {editId ? 'Verify System Update' : 'Confirm Enrollment'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                <div className="flex flex-col gap-2">
                    <h1 className="text-5xl font-black text-gray-900 tracking-tighter uppercase italic flex items-center gap-4">
                        <span className="text-blue-600 text-4xl">👨‍⚕️</span> Medical Staff
                    </h1>
                    <p className="text-xs font-black text-gray-400 uppercase tracking-[0.6em]">Medical Support & Patient Care</p>
                </div>
                <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white font-black px-10 py-5 rounded-[2rem] shadow-2xl shadow-blue-500/20 uppercase tracking-widest text-xs italic flex items-center gap-3 transition-all hover:scale-110 active:scale-95">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M12 4v16m8-8H4"></path></svg>
                    New Personnel
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-1 gap-8">
                {[
                    { label: 'Total clinical staff', val: stats.total, icon: '👩‍⚕️', color: 'blue' },
                ].map((s, idx) => (
                    <div key={idx} className="bg-white p-8 rounded-[3rem] shadow-2xl border border-gray-50 group hover:bg-gray-900 transition-all duration-500 max-w-sm">
                        <div className="flex justify-between items-start">
                            <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center text-2xl shadow-inner group-hover:bg-white/10 transition-colors">{s.icon}</div>
                            <div className="text-3xl font-black text-gray-900 group-hover:text-white transition-colors italic tabular-nums">{s.val}</div>
                        </div>
                        <div className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mt-6 group-hover:text-blue-400 transition-colors">{s.label}</div>
                    </div>
                ))}
            </div>

            {/* List */}
            <div className="bg-white rounded-[4rem] shadow-2xl overflow-hidden border border-gray-50">
                <div className="px-12 py-10 border-b border-gray-50 flex justify-between items-center bg-gray-50/20">
                    <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.4em] italic">Medical Staff Ledger</h2>
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="SEARCH BY ID OR NAME..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="bg-white border border-gray-200 rounded-full px-8 py-3 text-[10px] font-black tracking-widest focus:ring-2 focus:ring-blue-500 focus:outline-none w-80 transition-all placeholder:text-gray-500 uppercase italic shadow-sm"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-100/80 text-[11px] font-black uppercase tracking-[0.3em] text-gray-500 italic">
                                <th className="px-12 py-8">Staff ID</th>
                                <th className="px-12 py-8">Official Identity</th>
                                <th className="px-12 py-8">Classification</th>
                                <th className="px-12 py-8 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredStaff.map((s) => (
                                <tr key={s._id} className="hover:bg-blue-50/30 transition-all group border-l-8 border-transparent hover:border-blue-600">
                                    <td className="px-12 py-8">
                                        <span className="text-[10px] font-black text-gray-600 bg-gray-200/50 px-4 py-2 rounded-xl font-mono tracking-tighter">#{s._id.slice(-6).toUpperCase()}</span>
                                    </td>
                                    <td className="px-12 py-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-lg font-black text-white shadow-xl rotate-3 group-hover:rotate-0 transition-transform">
                                                {s.name.charAt(0)}
                                            </div>
                                            <div className="flex flex-col">
                                                <div className="text-xl font-black text-gray-900 uppercase italic tracking-tighter">
                                                    {s.name}
                                                </div>
                                                <div className="text-[11px] font-black text-blue-600 uppercase tracking-widest mt-1 italic">
                                                    {s.department?.name || 'General Access'} • {s.specialization || 'Clinical Support'}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-12 py-8">
                                        <div className="flex flex-col">
                                            <span className="text-xs font-black text-blue-900 uppercase italic tracking-tighter">{s.roleType || 'Personnel'}</span>
                                            <span className="text-[11px] font-black text-blue-600 font-mono mt-1 tracking-tight">{s.phone || s.contact}</span>
                                        </div>
                                    </td>
                                    <td className="px-12 py-8">
                                        <div className="flex gap-4 justify-end opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0">
                                            <button onClick={() => handleEdit(s)} className="p-3 bg-blue-50 rounded-xl text-blue-600 hover:bg-blue-600 hover:text-white shadow-sm transition-all" title="Edit Staff Member"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg></button>
                                            <button onClick={() => handleDelete(s._id)} className="p-3 bg-red-50 rounded-xl text-red-500 hover:bg-red-500 hover:text-white shadow-sm transition-all" title="Remove Personnel"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="p-12 bg-gray-50/50 border-t border-gray-100 flex justify-between items-center text-[10px] font-black text-gray-600 uppercase tracking-[0.3em] italic">
                    <div>Total Medical Staff: {filteredStaff.length}</div>
                    <div className="flex gap-3">
                        <button className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-sm text-gray-600">«</button>
                        <button className="w-10 h-10 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-500/30 flex items-center justify-center italic">1</button>
                        <button className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-sm text-gray-600">»</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MedicalStaff;
