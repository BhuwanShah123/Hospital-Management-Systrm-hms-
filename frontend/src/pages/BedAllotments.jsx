import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { toast } from 'react-toastify';

const BedAllotments = () => {
    const [allotments, setAllotments] = useState([]);
    const [dbDepartments, setDbDepartments] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterDept, setFilterDept] = useState('All');
    const [filterWard, setFilterWard] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState('Allot'); // 'Allot', 'AddBed', 'Maintenance'
    const [activeLogTab, setActiveLogTab] = useState('allotted');
    const token = localStorage.getItem('token');
    const MAX_WARD_CAPACITY = 15;

    const [newEntry, setNewEntry] = useState({
        patientName: '',
        department: '',
        ward: '',
        bedNumber: '',
        category: '',
        status: 'Available',
        quantity: 1
    });

    const [editId, setEditId] = useState(null);

    const fetchAllotments = async () => {
        try {
            const res = await api.get('/allotments');
            setAllotments(res.data);
        } catch (err) {
            toast.error('Failed to load allotments');
        }
    };

    useEffect(() => {
        fetchAllotments();
        const fetchDepartments = async () => {
            try {
                const res = await api.get('/departments');
                setDbDepartments(res.data);
            } catch (err) {
                console.error('Failed to load departments');
            }
        };
        fetchDepartments();
    }, []);

    const wards = Array.from({ length: 26 }, (_, i) => `Ward ${String.fromCharCode(65 + i)}-1`);
    const beds = Array.from({ length: 250 }, (_, i) => i + 1);

    const filteredAllotments = useMemo(() => {
        return allotments.filter(item => {
            const matchesSearch =
                (item.patientName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.bedNumber.toString().toLowerCase().includes(searchQuery.toLowerCase()) ||
                item._id.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesDept = filterDept === 'All' || item.department === filterDept;
            const matchesWard = filterWard === 'All' || item.ward === filterWard;
            
            // Tab Specific Filtering
            let matchesTab = true;
            if (activeLogTab === 'allotted') matchesTab = item.status === 'Allotted';
            if (activeLogTab === 'maintenance') matchesTab = item.status === 'Maintenance';
            if (activeLogTab === 'unit') matchesTab = item.status === 'Available';

            return matchesSearch && matchesDept && matchesWard && matchesTab;
        });
    }, [allotments, searchQuery, filterDept, filterWard, activeLogTab]);

    const stats = useMemo(() => {
        const capacity = 1800; // Baseline Hospital Capacity
        const occupied = allotments.filter(a => a.status === 'Allotted').length;
        const maintenance = allotments.filter(a => a.status === 'Maintenance').length;
        const available = capacity - occupied - maintenance;
        return { total: capacity, occupied, available, maintenance };
    }, [allotments]);



    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = { ...newEntry };
            if (modalType === 'AddBed') {
                payload.status = 'Available';
                payload.patientName = 'AVAILABLE';
            } else if (modalType === 'Maintenance') {
                payload.status = 'Maintenance';
                payload.patientName = 'MAINTENANCE';
            } else {
                payload.status = 'Allotted';
            }

            if (editId) {
                await api.put(`/allotments/${editId}`, payload);
                toast.success('System record updated');
            } else {
                if (modalType === 'AddBed' && !editId) {
                    const bedsInWard = allotments.filter(a => a.ward === payload.ward && a.department === payload.department).length;
                    if (bedsInWard + (newEntry.quantity || 1) > MAX_WARD_CAPACITY) {
                        toast.error(`Capacity Breach: ${payload.ward} cannot exceed ${MAX_WARD_CAPACITY} units`);
                        return;
                    }
                }

                if (modalType === 'AddBed' && newEntry.quantity > 1) {
                    const bulkBeds = [];
                    const bedsInWard = allotments.filter(a => a.ward === payload.ward && a.department === payload.department).length;
                    const baseNum = bedsInWard + 1;
                    
                    for (let i = 0; i < newEntry.quantity; i++) {
                        bulkBeds.push({
                            ...payload,
                            bedNumber: (baseNum + i).toString().padStart(2, '0'),
                            patientName: 'AVAILABLE',
                            status: 'Available'
                        });
                    }
                    await api.post('/allotments/bulk', { beds: bulkBeds });
                    toast.success(`${newEntry.quantity} Units successfully registered`);
                } else {
                    if (modalType === 'AddBed' && !editId) {
                        const bedsInWard = allotments.filter(a => a.ward === payload.ward && a.department === payload.department).length;
                        payload.bedNumber = (bedsInWard + 1).toString().padStart(2, '0');
                    }
                    await api.post('/allotments', payload);
                    toast.success('Bed successfully processed');
                }
            }
            fetchAllotments();
            closeModal();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Operation failed');
        }
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditId(null);
        setModalType('Allot');
        setNewEntry({
            patientName: '',
            department: '',
            ward: '',
            bedNumber: '',
            category: '',
            status: 'Available',
            quantity: 1
        });
    };

    const openModal = (type, data = null) => {
        setModalType(type);
        if (data) {
            setNewEntry({
                patientName: data.patientName,
                department: data.department,
                ward: data.ward,
                bedNumber: data.bedNumber,
                category: data.category,
                status: data.status,
                quantity: 1
            });
            setEditId(data._id);
        }
        setIsModalOpen(true);
    };

    const resetFilters = () => {
        setSearchQuery('');
        setFilterDept('All');
        setFilterWard('All');
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to remove this unit from the registry?')) {
            try {
                await api.delete(`/allotments/${id}`);
                toast.success('Unit removed');
                fetchAllotments();
            } catch (err) {
                toast.error('Removal failed');
            }
        }
    };

    return (
        <div className="space-y-10 animate-fade-in relative">
            {/* Unified Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-md z-[100] flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl p-10 border border-gray-100 animate-slide-up">
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">
                                    {modalType === 'AddBed' ? 'Register New Unit' : modalType === 'Maintenance' ? 'Condition Protocol' : 'Patient Allotment'}
                                </h2>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Bed Allotment Management</p>
                            </div>
                            <button onClick={closeModal} className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 hover:text-red-500 transition-all hover:rotate-90">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Unit ID (Bed No)</label>
                                    {modalType !== 'Allot' ? (
                                        <div className="w-full bg-blue-50/50 border-blue-100 p-4 rounded-xl border flex items-center justify-between">
                                            <span className="font-black text-blue-700 italic">
                                                {editId ? `Editing Unit #${newEntry.bedNumber}` : 
                                                 (newEntry.ward && newEntry.department && modalType === 'AddBed') ? 
                                                 `AUTO GEN: #${(allotments.filter(a => a.ward === newEntry.ward && a.department === newEntry.department).length + 1).toString().padStart(2, '0')}` : 
                                                 (newEntry.bedNumber || 'PENDING')}
                                            </span>
                                            {newEntry.ward && newEntry.department && modalType === 'AddBed' && (
                                                <span className="text-[10px] font-bold text-blue-400">
                                                    Ward Load: {allotments.filter(a => a.ward === newEntry.ward && a.department === newEntry.department).length}/{MAX_WARD_CAPACITY}
                                                </span>
                                            )}
                                        </div>
                                    ) : (
                                        <select
                                            className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
                                            value={editId || ''}
                                            onChange={(e) => {
                                                const selectedBed = allotments.find(a => a._id === e.target.value);
                                                if (selectedBed) {
                                                    setNewEntry({
                                                        ...newEntry,
                                                        bedNumber: selectedBed.bedNumber,
                                                        category: selectedBed.category,
                                                        department: selectedBed.department,
                                                        ward: selectedBed.ward
                                                    });
                                                    setEditId(selectedBed._id);
                                                } else {
                                                    setNewEntry({ ...newEntry, bedNumber: '' });
                                                    setEditId(null);
                                                }
                                            }}
                                            required
                                        >
                                            {allotments.filter(a => {
                                                if (modalType !== 'Maintenance' && a.status !== 'Available') return false;
                                                if (newEntry.department && a.department !== newEntry.department) return false;
                                                if (newEntry.ward && a.ward !== newEntry.ward) return false;
                                                return true;
                                            }).length === 0 ? (
                                                <option value="" disabled>No Units Eligible in registry</option>
                                            ) : (
                                                <>
                                                    <option value="">Select Bed Unit</option>
                                                    {allotments
                                                        .filter(a => {
                                                            if (modalType !== 'Maintenance' && a.status !== 'Available') return false;
                                                            if (newEntry.department && a.department !== newEntry.department) return false;
                                                            if (newEntry.ward && a.ward !== newEntry.ward) return false;
                                                            return true;
                                                        })
                                                        .map(b => (
                                                            <option key={b._id} value={b._id}>Unit #{b.bedNumber.toString().padStart(2, '0')} - {b.department} ({b.ward})</option>
                                                        ))}
                                                </>
                                            )}
                                        </select>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Tier Category</label>
                                    <select
                                        className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
                                        value={newEntry.category}
                                        onChange={(e) => setNewEntry({ ...newEntry, category: e.target.value })}
                                        required
                                    >
                                        <option value="">Select Option</option>
                                        <option>General</option>
                                        <option>ICU</option>
                                        <option>Emergency</option>
                                        <option>Private</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Dept. Location</label>
                                    <select
                                        className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
                                        value={newEntry.department}
                                        onChange={(e) => setNewEntry({ ...newEntry, department: e.target.value })}
                                        required
                                    >
                                        <option value="">Select Option</option>
                                        {dbDepartments.map(d => <option key={d._id} value={d.name}>{d.name}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1"> Ward</label>
                                    <select
                                        className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
                                        value={newEntry.ward}
                                        onChange={(e) => setNewEntry({ ...newEntry, ward: e.target.value })}
                                        required
                                    >
                                        <option value="">Select Option</option>
                                        {wards.map(w => <option key={w}>{w}</option>)}
                                    </select>
                                </div>
                            </div>

                            {modalType === 'AddBed' && !editId && (
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Batch Quantity</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="50"
                                        className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
                                        value={newEntry.quantity}
                                        onChange={(e) => setNewEntry({ ...newEntry, quantity: parseInt(e.target.value) || 1 })}
                                        required
                                    />
                                </div>
                            )}

                            {modalType === 'Allot' && (
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Patient Name</label>
                                    <input
                                        type="text"
                                        placeholder="Enter Legal Name"
                                        required
                                        className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
                                        value={newEntry.patientName}
                                        onChange={(e) => setNewEntry({ ...newEntry, patientName: e.target.value })}
                                    />
                                </div>
                            )}

                            {modalType === 'Maintenance' && (
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Protocol Action</label>
                                    <div className="p-4 bg-orange-50 border border-orange-100 rounded-xl flex items-center gap-3">
                                        <span className="text-xl">🧹</span>
                                        <p className="text-xs font-bold text-orange-700 italic">This unit will be flagged for technical maintenance and sanitation.</p>
                                    </div>
                                </div>
                            )}

                            <button className={`w-full ${modalType === 'Maintenance' ? 'bg-orange-600' : 'bg-blue-600'} hover:opacity-90 text-white font-black py-5 rounded-2xl shadow-xl uppercase tracking-widest text-xs italic mt-4 transition-all hover:scale-[1.02]`}>
                                {modalType === 'AddBed' ? 'Synchronize New Unit' : modalType === 'Maintenance' ? 'Authorize Maintenance' : 'Confirm Patient Allotment'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Header Area */}
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-8">
                <div className="flex flex-col gap-2">
                    <h1 className="text-5xl font-black text-gray-900 tracking-tighter uppercase italic flex items-center gap-4">
                        <span className="text-blue-600 text-4xl">🏥</span> Bed Registry
                    </h1>
                    <p className="text-xs font-black text-gray-400 uppercase tracking-[0.5em]">Ward & Department Bed Management</p>
                </div>
                <div className="flex flex-wrap gap-4">
                    <button
                        onClick={() => openModal('AddBed')}
                        className="bg-white border border-gray-200 text-gray-900 font-black px-6 py-4 rounded-2xl shadow-lg hover:bg-gray-50 uppercase tracking-widest text-[10px] italic flex items-center gap-2 transition-all hover:scale-105"
                    >
                        <span className="text-lg">➕</span> Add Unit
                    </button>
                    <button
                        onClick={() => openModal('Allot')}
                        className="bg-blue-600 text-white font-black px-8 py-4 rounded-2xl shadow-xl shadow-blue-500/20 uppercase tracking-widest text-xs italic flex items-center gap-3 transition-all hover:scale-105"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg>
                        Allot Patient
                    </button>
                    <button
                        onClick={() => openModal('Maintenance')}
                        className="bg-orange-600 text-white font-black px-6 py-4 rounded-2xl shadow-xl shadow-orange-500/20 uppercase tracking-widest text-[10px] italic flex items-center gap-2 transition-all hover:scale-105"
                    >
                        <span className="text-lg">🧹</span> Maintenance
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Total Units', val: stats.total, icon: '🏩', bg: 'bg-gray-50', text: 'text-gray-900' },
                    { label: 'Available', val: stats.available, icon: '✅', bg: 'bg-green-50', text: 'text-green-700' },
                    { label: 'Occupied', val: stats.occupied, icon: '🛌', bg: 'bg-red-50', text: 'text-red-700' },
                    { label: 'Maintenance', val: stats.maintenance, icon: '🧹', bg: 'bg-orange-50', text: 'text-orange-700' }
                ].map((s, i) => (
                    <div key={i} className="bg-white p-6 rounded-[2.5rem] shadow-2xl border border-gray-50 flex flex-col items-center group hover:border-blue-200 transition-all">
                        <div className={`w-14 h-14 ${s.bg} rounded-3xl flex items-center justify-center text-3xl shadow-inner mb-4 group-hover:scale-110 transition-transform`}>
                            {s.icon}
                        </div>
                        <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">{s.label}</div>
                        <div className={`text-3xl font-black ${s.text} mt-1 uppercase italic tabular-nums`}>{s.val.toString().padStart(2, '0')}</div>
                    </div>
                ))}
            </div>

            <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-gray-50">
                <div className="p-0 border-b border-gray-100 bg-gray-50/20">
                    <div className="flex border-b border-gray-100 px-8">
                        {[
                            { id: 'allotted', label: 'Patient Allotments', icon: '🛌' },
                            { id: 'unit', label: 'Unit Inventory', icon: '📦' },
                            { id: 'maintenance', label: 'Maintenance Ledger', icon: '🧹' }
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveLogTab(tab.id)}
                                className={`px-8 py-8 text-[11px] font-black uppercase tracking-[0.2em] relative transition-all flex items-center gap-3 ${activeLogTab === tab.id ? 'text-blue-600 italic' : 'text-gray-400 hover:text-gray-900'}`}
                            >
                                <span className="text-lg">{tab.icon}</span>
                                {tab.label}
                                {activeLogTab === tab.id && (
                                    <div className="absolute bottom-0 left-0 w-full h-1.5 bg-blue-600 rounded-full animate-width-in"></div>
                                )}
                            </button>
                        ))}
                    </div>

                    <div className="p-8 flex flex-col lg:flex-row justify-between items-center gap-6">
                        <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.4em] italic">
                            {activeLogTab === 'all' ? 'Unified System Log' :
                             activeLogTab === 'unit' ? 'Operational Unit Records' :
                             activeLogTab === 'allotted' ? 'Clinical Occupancy Ledger' : 'Technical Maintenance Roll'}
                        </h2>
                        <div className="flex flex-wrap gap-4 items-center justify-center">
                            <select
                                value={filterDept}
                                onChange={(e) => setFilterDept(e.target.value)}
                                className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-widest focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all cursor-pointer shadow-sm"
                            >
                                <option value="All">All Departments</option>
                                {dbDepartments.map(d => <option key={d._id} value={d.name}>{d.name}</option>)}
                            </select>
                            <select
                                value={filterWard}
                                onChange={(e) => setFilterWard(e.target.value)}
                                className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-widest focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all cursor-pointer shadow-sm"
                            >
                                <option value="All">All Wards</option>
                                {wards.map(w => <option key={w}>{w}</option>)}
                            </select>
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Search log records..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none w-64 transition-all shadow-inner"
                                />
                                <svg className="w-4 h-4 absolute right-3 top-2.5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-100/80 text-[11px] font-black uppercase tracking-[0.2em] text-gray-600">
                                <th className="px-8 py-7">ID Hash</th>
                                <th className="px-8 py-7">Department</th>
                                <th className="px-8 py-7">Ward</th>
                                <th className="px-8 py-7">Tier</th>
                                <th className="px-8 py-7">Bed No</th>
                                <th className="px-8 py-7">Subject / Patient</th>
                                <th className="px-8 py-7 text-center">Protocol Status</th>
                                <th className="px-8 py-7 text-right">Control</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredAllotments.length > 0 ? (
                                filteredAllotments.map((item) => (
                                    <tr key={item._id} className="hover:bg-blue-50/30 transition-all border-l-4 border-transparent hover:border-blue-500 group">
                                        <td className="px-8 py-8">
                                            <span className="text-[10px] font-black text-gray-400 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 font-mono">#{item._id.slice(-6).toUpperCase()}</span>
                                        </td>
                                        <td className="px-8 py-8">
                                            <Link to="/departments" className="hover:scale-105 transition-transform inline-block">
                                                <span className="text-xs font-black text-gray-700 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 italic uppercase tracking-tighter hover:bg-blue-600 hover:text-white transition-all">
                                                    {item.department}
                                                </span>
                                            </Link>
                                        </td>
                                        <td className="px-8 py-8 text-[10px] font-black text-gray-400 uppercase tracking-widest">{item.ward}</td>
                                        <td className="px-8 py-8">
                                            <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border ${item.category === 'ICU' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-purple-50 text-purple-600 border-purple-100'}`}>{item.category}</span>
                                        </td>
                                        <td className="px-8 py-8 text-sm font-black text-blue-600 font-mono tracking-tighter">UNIT-{item.bedNumber.toString().padStart(3, '0')}</td>
                                        <td className="px-8 py-8">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-9 h-9 rounded-2xl flex items-center justify-center text-xs font-black shadow-sm ${item.status === 'Allotted' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                                                    {(item.patientName || 'A').charAt(0)}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-black text-gray-900 group-hover:text-blue-700 transition-colors uppercase italic">{item.patientName || 'AVAILABLE'}</span>
                                                    <span className="text-[9px] font-bold text-gray-400">Registry Reference</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-8 text-center">
                                            <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-full border ${item.status === 'Allotted' ? 'bg-red-50 text-red-600 border-red-100' :
                                                item.status === 'Maintenance' ? 'bg-orange-50 text-orange-600 border-orange-100' :
                                                    'bg-green-50 text-green-600 border-green-100'
                                                }`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-8">
                                            <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                                                <button onClick={() => openModal('Allot', item)} className="p-2.5 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-blue-100">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                                                </button>
                                                <button onClick={() => handleDelete(item._id)} className="p-2.5 bg-red-50 text-red-500 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm border border-red-100">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="8" className="px-8 py-32 text-center text-gray-300 font-black uppercase italic tracking-[0.5em] text-xs">
                                        {activeLogTab === 'allotted' ? 'No occupied units found in current view...' :
                                         activeLogTab === 'maintenance' ? 'No units currently in maintenance protocol...' :
                                         'System Node Offline: No Units Detected in Ledger'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="p-10 border-t border-gray-100 bg-gray-50/50 flex justify-between items-center">
                    <div className="text-[10px] font-black text-gray-600 uppercase tracking-widest italic">Ward Capacity: Max {MAX_WARD_CAPACITY} Units/Ward Optimized</div>
                    <div className="flex gap-6 items-center">
                        <div className="flex -space-x-3">
                            <div className="w-8 h-8 rounded-full bg-blue-100 border-2 border-white"></div>
                            <div className="w-8 h-8 rounded-full bg-green-100 border-2 border-white"></div>
                            <div className="w-8 h-8 rounded-full bg-orange-100 border-2 border-white"></div>
                        </div>
                        <button onClick={resetFilters} className="text-[10px] font-black text-blue-600 uppercase border-b-2 border-blue-600 pb-0.5 hover:text-blue-800 transition-colors">Purge Filters</button>
                    </div>
                </div>
            </div>
        </div >
    );
};

export default BedAllotments;
