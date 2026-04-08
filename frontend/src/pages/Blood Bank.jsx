import React, { useEffect, useState, useMemo } from 'react';
import api from '../api';
import { toast } from 'react-toastify';

const BloodBank = () => {
    const [donors, setDonors] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState({ name: '', bloodGroup: '', phone: '', lastDonationDate: '' });
    const [editId, setEditId] = useState(null);
    const token = localStorage.getItem('token');
    const storedRole = localStorage.getItem('role');
    const role = storedRole === 'undefined' || !storedRole ? 'Admin' : storedRole;

    const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

    const fetchDonors = async () => {
        try {
            const res = await api.get('/donors');
            setDonors(res.data);
        } catch (err) {
            toast.error('Failed to load blood donors');
        }
    };

    useEffect(() => { fetchDonors(); }, []);

    const filteredDonors = useMemo(() => {
        return donors.filter(d =>
            d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            d.bloodGroup.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [donors, searchQuery]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editId) {
                await api.put(`/donors/${editId}`, formData);
                toast.success('Donor information updated');
            } else {
                await api.post('/donors', formData);
                toast.success('Donor registered successfully');
            }
            fetchDonors();
            setEditId(null);
            setFormData({ name: '', bloodGroup: '', phone: '', lastDonationDate: '' });
        } catch (err) {
            toast.error('Operation failed');
        }
    };

    const handleEdit = (donor) => {
        setFormData({
            name: donor.name,
            bloodGroup: donor.bloodGroup,
            phone: donor.phone,
            lastDonationDate: donor.lastDonationDate ? donor.lastDonationDate.split('T')[0] : ''
        });
        setEditId(donor._id);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this donor record?')) {
            try {
                await api.delete(`/donors/${id}`);
                toast.success('Record deleted');
                fetchDonors();
            } catch (err) {
                toast.error('Delete failed');
            }
        }
    };

    const inventory = bloodGroups.map(group => ({
        group,
        count: donors.filter(d => d.bloodGroup === group).length
    }));

    return (
        <div className="space-y-10 animate-fade-in">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic flex items-center gap-3">
                        <span className="text-red-600">🩸</span> Blood Bank Inventory
                    </h1>
                    <p className="text-xs font-black text-gray-400 uppercase tracking-[0.5em] mt-2">Critical Life-Saving Logistics</p>
                </div>
                <div className="bg-white px-8 py-4 rounded-3xl shadow-xl border border-gray-100 flex flex-col items-center">
                    <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest italic mb-1">Total Unit Holders</span>
                    <span className="text-3xl font-black text-red-600 italic tracking-tighter">{donors.length}</span>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-6">
                {inventory.map((item, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-[2.5rem] shadow-2xl border border-gray-50 flex flex-col items-center justify-center transition-all hover:scale-110 hover:shadow-red-500/10 group cursor-default">
                        <div className={`w-14 h-14 rounded-2xl mb-4 flex items-center justify-center text-xl font-black shadow-inner transition-all duration-500 ${item.count > 0 ? 'bg-red-600 text-white shadow-red-900/40 rotate-12 scale-110' : 'bg-gray-50 text-gray-300'}`}>
                            {item.group}
                        </div>
                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest italic">{item.count} Units</span>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-1">
                    <form onSubmit={handleSubmit} className="bg-white p-10 rounded-[3rem] shadow-2xl border border-gray-50 relative overflow-hidden sticky top-32">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-full -mr-16 -mt-16 opacity-30"></div>
                        <div className="flex justify-between items-center mb-8 relative z-10">
                            <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-3 italic uppercase">
                                {editId ? 'Adjust Entry' : 'Donor Entry'}
                            </h2>
                            {editId && (
                                <button onClick={() => { setEditId(null); setFormData({ name: '', bloodGroup: '', phone: '', lastDonationDate: '' }); }} className="text-xs font-black text-red-500 uppercase border-b border-red-500">Reset</button>
                            )}
                        </div>

                        <div className="space-y-6 relative z-10">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Donor Full Identity</label>
                                <input
                                    type="text"
                                    placeholder="Enter verified name"
                                    required
                                    className="w-full bg-gray-50 border-gray-100 focus:ring-2 focus:ring-red-500 p-4 rounded-xl border transition-all font-bold"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Serology Type</label>
                                    <select
                                        required
                                        className="w-full bg-gray-50 border-gray-100 focus:ring-2 focus:ring-red-500 p-4 rounded-xl border transition-all font-bold"
                                        value={formData.bloodGroup}
                                        onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                                    >
                                        <option value="">Matrix</option>
                                        {bloodGroups.map(g => <option key={g} value={g}>{g}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Transaction Date</label>
                                    <input
                                        type="date"
                                        className="w-full bg-gray-50 border-gray-100 focus:ring-2 focus:ring-red-500 p-4 rounded-xl border transition-all font-bold"
                                        value={formData.lastDonationDate}
                                        onChange={(e) => setFormData({ ...formData, lastDonationDate: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Secure Contact</label>
                                <input
                                    type="text"
                                    placeholder="+977 XXXXXXXXXX"
                                    required
                                    className="w-full bg-gray-50 border-gray-100 focus:ring-2 focus:ring-red-500 p-4 rounded-xl border transition-all font-bold"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>

                             <button type="submit" className={`w-full ${editId ? 'bg-blue-600 shadow-blue-500/20' : 'bg-red-600 shadow-red-500/20'} hover:opacity-90 text-white font-black py-5 rounded-2xl transition-all shadow-xl active:scale-95 uppercase tracking-widest text-xs italic mt-4`}>
                                {editId ? 'Apply Synchronisation' : 'Log Donor Data'}
                            </button>
                        </div>
                        <div className="px-10 py-8 bg-gray-50/50 border-t border-gray-100 flex justify-between items-center text-[10px] font-black text-gray-600 uppercase tracking-widest italic">
                            System Registry Index: Verified Serology Logs Active
                        </div>
                    </form>
                </div>

                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-[3rem] shadow-2xl border border-gray-50 overflow-hidden flex flex-col">
                        <div className="px-10 py-8 border-b border-gray-50 bg-gray-50/20 flex flex-col md:flex-row justify-between items-center gap-6">
                            <h2 className="text-xs font-black text-gray-500 uppercase tracking-[0.4em] italic">Registry Archives</h2>
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Filter by Name or Type..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="bg-white border border-gray-200 rounded-xl px-12 py-3 text-xs font-bold focus:ring-2 focus:ring-red-500 focus:outline-none w-80 shadow-inner"
                                />
                                <svg className="w-5 h-5 absolute left-4 top-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-100/80 text-[11px] font-black uppercase tracking-[0.25em] text-gray-600">
                                    <tr>
                                        <th className="px-10 py-6">Donor Identity</th>
                                        <th className="px-10 py-6">Serology Type</th>
                                        <th className="px-10 py-6">Last Transaction</th>
                                        {role === 'Admin' && <th className="px-10 py-6 text-right">Ops</th>}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {filteredDonors.length > 0 ? filteredDonors.map(donor => (
                                        <tr key={donor._id} className="hover:bg-red-50/30 transition-all duration-300 border-l-4 border-transparent hover:border-red-600 group">
                                            <td className="px-10 py-8">
                                                <div className="flex flex-col">
                                                    <span className="font-black text-gray-900 italic text-xl tracking-tight group-hover:text-red-700 transition-colors uppercase">{donor.name}</span>
                                                    <span className="text-[10px] font-mono text-gray-600 font-bold uppercase tracking-widest mt-1">TEL: {donor.phone}</span>
                                                </div>
                                            </td>
                                            <td className="px-10 py-8">
                                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-sm font-black italic border shadow-sm ${donor.bloodGroup.includes('+') ? 'bg-red-50 text-red-600 border-red-100' : 'bg-gray-50 text-gray-600 border-gray-100'}`}>
                                                    {donor.bloodGroup}
                                                </div>
                                            </td>
                                            <td className="px-10 py-8">
                                                <div className="flex flex-col">
                                                    <span className="text-gray-900 font-black italic text-sm">
                                                        {donor.lastDonationDate ? new Date(donor.lastDonationDate).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) : 'No History'}
                                                    </span>
                                                    <span className="text-[9px] font-black uppercase tracking-widest text-gray-600">Validated Log Entry</span>
                                                </div>
                                            </td>
                                             {role === 'Admin' && (
                                                <td className="px-10 py-8 text-right">
                                                    <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button
                                                            onClick={() => handleEdit(donor)}
                                                            className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-blue-100"
                                                            title="Edit Entry"
                                                        >
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(donor._id)}
                                                            className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm border border-red-100"
                                                            title="Delete Entry"
                                                        >
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                                        </button>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="4" className="px-10 py-32 text-center text-gray-300 font-black italic uppercase tracking-[0.5em]">No inventory matches found</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BloodBank;
