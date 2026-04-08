import React, { useEffect, useState, useMemo } from 'react';
import api from '../api';
import { toast } from 'react-toastify';

const Billing = () => {
  const [billings, setBillings] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [stats, setStats] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [detailBill, setDetailBill] = useState(null);
  const [editId, setEditId] = useState(null);
  const [selectedBilling, setSelectedBilling] = useState(null);
  const [paymentData, setPaymentData] = useState({ amount: '', method: 'Cash' });

  const emptyForm = {
    patientName: '', patientPhone: '', patientEmail: '', patientAddress: '',
    patientId: '', doctor: '', department: '',
    insuranceProvider: '', insurancePolicyNumber: '', claimStatus: 'Not Filed',
    services: [{ name: '', category: 'Consultation', quantity: 1, unitCost: '' }],
    discount: 0, taxAmount: 0, insuranceAmount: 0,
    paymentStatus: 'Pending', paymentMethod: 'Cash', dueDate: '', notes: ''
  };
  const [formData, setFormData] = useState(emptyForm);

  const fetchAll = async () => {
    try {
      const [bRes, pRes, dRes, sRes, dpRes] = await Promise.all([
        api.get('/billings'),
        api.get('/patients'),
        api.get('/doctors'),
        api.get('/billings/stats'),
        api.get('/departments'),
      ]);
      setBillings(bRes.data);
      setPatients(pRes.data);
      setDoctors(dRes.data);
      setStats(sRes.data);
      setDepartments(dpRes.data);
    } catch { toast.error('Failed to load data'); }
  };

  useEffect(() => { fetchAll(); }, []);

  const filteredBillings = useMemo(() => {
    let list = billings;
    if (filterStatus !== 'All') list = list.filter(b => b.paymentStatus === filterStatus);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(b =>
        b.patientName?.toLowerCase().includes(q) ||
        b.doctor?.toLowerCase().includes(q) ||
        b.invoiceNumber?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [billings, searchQuery, filterStatus]);

  // When a patient is selected from dropdown, auto-fill their details, calculate room charges, and append unpaid dues
  const handlePatientSelect = (patientId) => {
    if (!patientId) {
      setFormData({ ...formData, patientId: '', patientName: '', patientPhone: '', patientEmail: '', patientAddress: '', doctor: '', department: '' });
      return;
    }
    const p = patients.find(pt => pt._id === patientId);
    if (p) {
      let newServices = [];

      // Auto-calculate Room Charges based on admission date (assuming Rs. 1000/day)
      if (p.admissionDate) {
        const daysAdmitted = Math.max(1, Math.ceil((new Date() - new Date(p.admissionDate)) / (1000 * 60 * 60 * 24)));
        newServices.push({
          name: `Room Charges (${daysAdmitted} Days)`,
          category: 'Room Charges',
          quantity: daysAdmitted,
          unitCost: 500,
        });
      }

      // Check for previous unpaid balances
      const previousDue = billings
        .filter(b => b.patientName === p.name && b.paymentStatus !== 'Paid')
        .reduce((sum, b) => sum + (b.dueAmount || 0), 0);
      
      if (previousDue > 0) {
        newServices.push({
          name: 'Previous Unpaid Balance',
          category: 'Other',
          quantity: 1,
          unitCost: previousDue,
        });
      }

      // If no auto-services got added, keep an empty row
      if (newServices.length === 0) {
        newServices = [{ name: '', category: 'Consultation', quantity: 1, unitCost: '' }];
      }

      const docName = p.assignedDoctor?.name || '';
      let docDept = '';
      if (docName) {
        const foundDoc = doctors.find(d => d.name === docName);
        if (foundDoc && foundDoc.department) {
          docDept = foundDoc.department.name || '';
        }
      }

      setFormData({
        ...formData,
        patientId: p._id,
        patientName: p.name,
        patientPhone: p.phone || '',
        patientEmail: p.email || '',
        patientAddress: p.address || '',
        department: docDept,
        doctor: docName,
        services: newServices,
      });
    }
  };

  const calcTotals = () => {
    const sub = formData.services.reduce((s, sv) => s + ((parseFloat(sv.unitCost) || 0) * (parseInt(sv.quantity) || 1)), 0);
    const fin = Math.max(0, sub - (parseFloat(formData.discount) || 0) + (parseFloat(formData.taxAmount) || 0) - (parseFloat(formData.insuranceAmount) || 0));
    return { totalAmount: sub, finalAmount: fin };
  };

  const addService = () => setFormData({ ...formData, services: [...formData.services, { name: '', category: 'Consultation', quantity: 1, unitCost: '' }] });
  const removeService = (i) => {
    const s = formData.services.filter((_, idx) => idx !== i);
    setFormData({ ...formData, services: s.length ? s : [{ name: '', category: 'Consultation', quantity: 1, unitCost: '' }] });
  };
  const updateService = (i, field, val) => {
    const s = [...formData.services];
    s[i][field] = val;
    s[i].totalCost = (parseFloat(s[i].unitCost) || 0) * (parseInt(s[i].quantity) || 1);
    setFormData({ ...formData, services: s });
  };

  const resetForm = () => { setFormData(emptyForm); setEditId(null); setIsModalOpen(false); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { totalAmount, finalAmount } = calcTotals();
    const services = formData.services
      .filter(s => s.name && s.name.trim() !== '')
      .map(s => ({ ...s, totalCost: (parseFloat(s.unitCost) || 0) * (parseInt(s.quantity) || 1) }));

    let paidAmount = 0, dueAmount = finalAmount;
    if (formData.paymentStatus === 'Paid') { paidAmount = finalAmount; dueAmount = 0; }
    else if (formData.paymentStatus === 'Partial') { paidAmount = Math.round(finalAmount / 2); dueAmount = finalAmount - paidAmount; }

    const payload = { ...formData, services, totalAmount, finalAmount, paidAmount, dueAmount };
    try {
      if (editId) { await api.put(`/billings/${editId}`, payload); toast.success('Invoice updated!'); }
      else { await api.post('/billings', payload); toast.success('Invoice created!'); }
      resetForm(); fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save'); }
  };

  const handleEdit = (b) => {
    setFormData({
      patientName: b.patientName || '', patientPhone: b.patientPhone || '',
      patientEmail: b.patientEmail || '', patientAddress: b.patientAddress || '',
      patientId: b.patientId || '', doctor: b.doctor || '', department: b.department || '',
      insuranceProvider: b.insuranceProvider || '', insurancePolicyNumber: b.insurancePolicyNumber || '',
      claimStatus: b.claimStatus || 'Not Filed',
      services: b.services?.length ? b.services : [{ name: '', category: 'Consultation', quantity: 1, unitCost: '' }],
      discount: b.discount || 0, taxAmount: b.taxAmount || 0, insuranceAmount: b.insuranceAmount || 0,
      paymentStatus: b.paymentStatus || 'Pending', paymentMethod: b.paymentMethod || 'Cash',
      dueDate: b.dueDate ? b.dueDate.slice(0, 10) : '', notes: b.notes || ''
    });
    setEditId(b._id); setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this billing record?')) return;
    try { await api.delete(`/billings/${id}`); toast.success('Deleted'); fetchAll(); }
    catch { toast.error('Delete failed'); }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/billings/${selectedBilling._id}/payment`, paymentData);
      toast.success('Payment recorded!');
      setIsPaymentModalOpen(false); fetchAll();
    } catch { toast.error('Payment failed'); }
  };

  const statusBadge = (s) => {
    const m = { Paid: 'bg-green-100 text-green-700', Partial: 'bg-amber-100 text-amber-700', Pending: 'bg-red-100 text-red-700', Overdue: 'bg-red-200 text-red-800' };
    return m[s] || 'bg-gray-100 text-gray-600';
  };

  // Get patient billing history
  const getPatientHistory = (patientName) => billings.filter(b => b.patientName === patientName);

  const { totalAmount: previewTotal, finalAmount: previewFinal } = calcTotals();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight flex items-center gap-3">
            <span className="text-blue-600">💰</span> Billing & Invoices
          </h1>
          <p className="text-sm text-gray-500 mt-1">Manage patient billing, payments & track records</p>
        </div>
        <button onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-2xl shadow-lg text-sm transition-all hover:scale-105 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
          New Invoice
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <p className="text-[10px] font-semibold text-gray-400 uppercase">Total Invoices</p>
          <p className="text-2xl font-black text-gray-900 mt-1">{stats.totalInvoices || 0}</p>
        </div>
        <div className="bg-green-50 rounded-2xl p-5 border border-green-100 shadow-sm">
          <p className="text-[10px] font-semibold text-green-500 uppercase">Revenue Collected</p>
          <p className="text-2xl font-black text-green-600 mt-1">Rs. {(stats.totalRevenue || 0).toLocaleString()}</p>
        </div>
        <div className="bg-red-50 rounded-2xl p-5 border border-red-100 shadow-sm">
          <p className="text-[10px] font-semibold text-red-400 uppercase">Pending Amount</p>
          <p className="text-2xl font-black text-red-600 mt-1">Rs. {(stats.totalPending || 0).toLocaleString()}</p>
        </div>
        <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100 shadow-sm">
          <p className="text-[10px] font-semibold text-blue-400 uppercase">Paid Invoices</p>
          <p className="text-2xl font-black text-blue-600 mt-1">{stats.paidCount || 0}</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input type="text" placeholder="Search patient, doctor, invoice..."
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 text-sm bg-white"
            value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['All', 'Pending', 'Partial', 'Paid', 'Overdue'].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${filterStatus === s ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-500 border-gray-200 hover:border-blue-300'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-xs font-semibold uppercase text-gray-500 tracking-wider">
              <tr>
                <th className="px-5 py-4">Invoice</th>
                <th className="px-5 py-4">Patient</th>
                <th className="px-5 py-4">Phone</th>
                <th className="px-5 py-4">Doctor</th>
                <th className="px-5 py-4">Total</th>
                <th className="px-5 py-4">Paid</th>
                <th className="px-5 py-4">Due</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredBillings.length > 0 ? filteredBillings.map(bill => (
                <tr key={bill._id} className="hover:bg-blue-50/30 transition-colors">
                  <td className="px-5 py-4"><span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">{bill.invoiceNumber || '—'}</span></td>
                  <td className="px-5 py-4">
                    <button onClick={() => { setDetailBill(bill); setIsDetailOpen(true); }}
                      className="font-bold text-gray-900 text-sm hover:text-blue-600 hover:underline transition-colors text-left">
                      {bill.patientName}
                    </button>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-500">{bill.patientPhone || '—'}</td>
                  <td className="px-5 py-4 text-sm text-gray-600">{bill.doctor || '—'}</td>
                  <td className="px-5 py-4 text-sm font-semibold">Rs. {(bill.finalAmount || 0).toLocaleString()}</td>
                  <td className="px-5 py-4 text-sm font-semibold text-green-600">Rs. {(bill.paymentStatus === 'Paid' ? (bill.finalAmount || 0) : (bill.paidAmount || 0)).toLocaleString()}</td>
                  <td className="px-5 py-4 text-sm font-bold text-red-600">{bill.paymentStatus === 'Paid' ? '—' : `Rs. ${(bill.dueAmount || bill.finalAmount || 0).toLocaleString()}`}</td>
                  <td className="px-5 py-4"><span className={`text-[10px] font-bold px-3 py-1 rounded-full ${statusBadge(bill.paymentStatus)}`}>{bill.paymentStatus}</span></td>
                  <td className="px-5 py-4 text-xs text-gray-400">{bill.createdAt ? new Date(bill.createdAt).toLocaleDateString() : '—'}</td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex justify-end gap-1">
                      {bill.paymentStatus !== 'Paid' && (
                        <button onClick={() => { setSelectedBilling(bill); setPaymentData({ amount: bill.dueAmount || '', method: 'Cash' }); setIsPaymentModalOpen(true); }}
                          className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-600 hover:text-white transition-all" title="Record Payment">💳</button>
                      )}
                      <button onClick={() => handleEdit(bill)} className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all" title="Edit">✏️</button>
                      <button onClick={() => handleDelete(bill._id)} className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-600 hover:text-white transition-all" title="Delete">🗑️</button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="10" className="px-6 py-16 text-center text-gray-300 font-semibold">No billing records found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Patient Detail / History Modal */}
      {isDetailOpen && detailBill && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10 rounded-t-2xl">
              <h2 className="text-lg font-bold text-gray-900">👤 Patient Record — {detailBill.patientName}</h2>
              <button onClick={() => setIsDetailOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 text-lg">✕</button>
            </div>
            <div className="p-6 space-y-6">
              {/* Patient Card */}
              <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><span className="text-gray-400 text-xs font-semibold block">Name</span><span className="font-bold text-gray-900">{detailBill.patientName}</span></div>
                  <div><span className="text-gray-400 text-xs font-semibold block">Phone</span><span className="font-bold text-gray-700">{detailBill.patientPhone || '—'}</span></div>
                  <div><span className="text-gray-400 text-xs font-semibold block">Email</span><span className="font-bold text-gray-700">{detailBill.patientEmail || '—'}</span></div>
                  <div><span className="text-gray-400 text-xs font-semibold block">Address</span><span className="font-bold text-gray-700">{detailBill.patientAddress || '—'}</span></div>
                  <div><span className="text-gray-400 text-xs font-semibold block">Doctor</span><span className="font-bold text-gray-700">{detailBill.doctor || '—'}</span></div>
                  <div><span className="text-gray-400 text-xs font-semibold block">Department</span><span className="font-bold text-gray-700">{detailBill.department || '—'}</span></div>
                </div>
              </div>

              {/* Current Invoice Services */}
              <div>
                <h3 className="text-sm font-bold text-gray-700 mb-3">🏥 Services on {detailBill.invoiceNumber}</h3>
                <div className="space-y-2">
                  {detailBill.services?.filter(s => s.name).map((s, i) => (
                    <div key={i} className="flex justify-between items-center bg-gray-50 px-4 py-3 rounded-xl border border-gray-100">
                      <div>
                        <span className="font-semibold text-gray-800 text-sm">{s.name}</span>
                        {s.category && <span className="text-[10px] ml-2 bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">{s.category}</span>}
                      </div>
                      <span className="font-bold text-gray-700 text-sm">Rs. {((s.unitCost || 0) * (s.quantity || 1)).toLocaleString()} <span className="text-xs text-gray-400 font-normal">× {s.quantity || 1}</span></span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center mt-4 pt-3 border-t border-gray-100">
                  <span className="text-sm font-bold text-gray-600">Total</span>
                  <span className="text-xl font-black text-blue-600">Rs. {(detailBill.finalAmount || 0).toLocaleString()}</span>
                </div>
              </div>

              {/* Billing History for this Patient */}
              <div>
                <h3 className="text-sm font-bold text-gray-700 mb-3">📋 All Billing History for {detailBill.patientName}</h3>
                <div className="space-y-2">
                  {getPatientHistory(detailBill.patientName).map((h, i) => (
                    <div key={i} className="flex justify-between items-center bg-gray-50 px-4 py-3 rounded-xl border border-gray-100">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">{h.invoiceNumber}</span>
                        <span className="text-xs text-gray-400">{new Date(h.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-gray-700">Rs. {(h.finalAmount || 0).toLocaleString()}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusBadge(h.paymentStatus)}`}>{h.paymentStatus}</span>
                      </div>
                    </div>
                  ))}
                </div>
                {getPatientHistory(detailBill.patientName).length > 1 && (
                  <div className="flex justify-between items-center mt-4 pt-3 border-t border-gray-100">
                    <span className="text-sm font-bold text-gray-600">Lifetime Total</span>
                    <span className="text-lg font-black text-gray-900">Rs. {getPatientHistory(detailBill.patientName).reduce((sum, h) => sum + (h.finalAmount || 0), 0).toLocaleString()}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10 rounded-t-2xl">
              <h2 className="text-xl font-bold text-gray-900">{editId ? '✏️ Edit Invoice' : '🧾 New Invoice'}</h2>
              <button onClick={resetForm} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 text-lg">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Patient Selection from Records */}
              <div>
                <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">👤 Select Patient from Records</h3>
                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 mb-4">
                  <label className="text-xs font-semibold text-blue-700 block mb-2">Select Existing Patient (auto-fills details)</label>
                  <select
                    className="w-full p-3 rounded-xl border border-blue-200 bg-white text-sm font-medium focus:ring-2 focus:ring-blue-500"
                    value={formData.patientId}
                    onChange={e => handlePatientSelect(e.target.value)}
                  >
                    <option value="">— Select a registered patient or type manually below —</option>
                    {patients.filter(p => p.status !== 'Discharged').map(p => (
                      <option key={p._id} value={p._id}>
                        {p.name} — {p.phone} — {p.disease} ({p.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500">Patient Name *</label>
                    <input type="text" required placeholder="Full name" className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 text-sm"
                      value={formData.patientName} onChange={e => setFormData({ ...formData, patientName: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500">Phone</label>
                    <input type="text" placeholder="Contact number" className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                      value={formData.patientPhone} onChange={e => setFormData({ ...formData, patientPhone: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500">Email</label>
                    <input type="email" placeholder="Email" className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                      value={formData.patientEmail} onChange={e => setFormData({ ...formData, patientEmail: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500">Address</label>
                    <input type="text" placeholder="Address" className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                      value={formData.patientAddress} onChange={e => setFormData({ ...formData, patientAddress: e.target.value })} />
                  </div>
                </div>
              </div>

              {/* Doctor & Department */}
              <div>
                <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">🩺 Doctor & Department</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500">Doctor</label>
                    <select className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                      value={formData.doctor} onChange={e => setFormData({ ...formData, doctor: e.target.value })}>
                      <option value="">— Select Doctor —</option>
                      {doctors
                        .filter(d => !formData.department || d.department?.name === formData.department)
                        .map(d => <option key={d._id} value={d.name}>{d.name} — {d.qualification}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500">Department</label>
                    <select className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                      value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })}>
                      <option value="">— Select Department —</option>
                      {departments.map(dp => <option key={dp._id} value={dp.name}>{dp.name}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Services */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">🏥 Services</h3>
                  <button type="button" onClick={addService} className="text-blue-600 hover:text-blue-700 text-xs font-bold">+ Add Service</button>
                </div>
                <div className="space-y-3">
                  {formData.services.map((srv, i) => (
                    <div key={i} className="grid grid-cols-12 gap-2 items-end bg-gray-50 p-3 rounded-xl border border-gray-100">
                      <div className="col-span-4 space-y-1">
                        <label className="text-[10px] font-semibold text-gray-400">Service Name</label>
                        <input type="text" placeholder="Service" className="w-full p-2.5 rounded-lg border border-gray-200 text-sm"
                          value={srv.name} onChange={e => updateService(i, 'name', e.target.value)} />
                      </div>
                      <div className="col-span-2 space-y-1">
                        <label className="text-[10px] font-semibold text-gray-400">Category</label>
                        <select className="w-full p-2.5 rounded-lg border border-gray-200 text-sm" value={srv.category} onChange={e => updateService(i, 'category', e.target.value)}>
                          {['Consultation', 'Laboratory', 'Radiology', 'Pharmacy', 'Surgery', 'Room Charges', 'Emergency', 'Other'].map(c => <option key={c}>{c}</option>)}
                        </select>
                      </div>
                      <div className="col-span-1 space-y-1">
                        <label className="text-[10px] font-semibold text-gray-400">Qty</label>
                        <input type="number" min="1" className="w-full p-2.5 rounded-lg border border-gray-200 text-sm"
                          value={srv.quantity} onChange={e => updateService(i, 'quantity', e.target.value)} />
                      </div>
                      <div className="col-span-2 space-y-1">
                        <label className="text-[10px] font-semibold text-gray-400">Unit Cost</label>
                        <input type="number" min="0" placeholder="Rs." className="w-full p-2.5 rounded-lg border border-gray-200 text-sm"
                          value={srv.unitCost} onChange={e => updateService(i, 'unitCost', e.target.value)} />
                      </div>
                      <div className="col-span-2 space-y-1">
                        <label className="text-[10px] font-semibold text-gray-400">Total</label>
                        <div className="p-2.5 rounded-lg bg-white border border-gray-200 text-sm font-bold text-gray-700">
                          Rs. {((parseFloat(srv.unitCost) || 0) * (parseInt(srv.quantity) || 1)).toLocaleString()}
                        </div>
                      </div>
                      <div className="col-span-1 flex justify-center">
                        {formData.services.length > 1 && (
                          <button type="button" onClick={() => removeService(i)} className="p-2 text-red-400 hover:text-red-600">✕</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Discounts */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500">Discount (Rs.)</label>
                  <input type="number" min="0" className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                    value={formData.discount} onChange={e => setFormData({ ...formData, discount: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500">Tax (Rs.)</label>
                  <input type="number" min="0" className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                    value={formData.taxAmount} onChange={e => setFormData({ ...formData, taxAmount: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500">Insurance Cover (Rs.)</label>
                  <input type="number" min="0" className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                    value={formData.insuranceAmount} onChange={e => setFormData({ ...formData, insuranceAmount: e.target.value })} />
                </div>
              </div>

              {/* Live Total */}
              <div className="bg-blue-50 rounded-xl p-4 border border-blue-100 flex justify-between items-center">
                <div className="text-xs text-gray-500 space-y-0.5">
                  <p>Subtotal: <b className="text-gray-700">Rs. {previewTotal.toLocaleString()}</b></p>
                  {parseFloat(formData.discount) > 0 && <p>Discount: <b className="text-red-500">-Rs. {parseFloat(formData.discount).toLocaleString()}</b></p>}
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400">Final Amount</p>
                  <p className="text-2xl font-black text-blue-600">Rs. {previewFinal.toLocaleString()}</p>
                </div>
              </div>

              {/* Payment */}
              <div>
                <h3 className="text-sm font-bold text-gray-700 mb-3">💳 Payment</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500">Payment Status</label>
                    <select className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                      value={formData.paymentStatus} onChange={e => setFormData({ ...formData, paymentStatus: e.target.value })}>
                      {['Pending', 'Paid', 'Partial', 'Overdue'].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500">Payment Method</label>
                    <select className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                      value={formData.paymentMethod} onChange={e => setFormData({ ...formData, paymentMethod: e.target.value })}>
                      {['Cash', 'Card', 'Insurance', 'Bank Transfer', 'Online', 'Other'].map(m => <option key={m}>{m}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500">Due Date</label>
                    <input type="date" className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                      value={formData.dueDate} onChange={e => setFormData({ ...formData, dueDate: e.target.value })} />
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500">Notes</label>
                <textarea placeholder="Additional notes..." className="w-full p-3 rounded-xl border border-gray-200 text-sm resize-none h-20"
                  value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} />
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button type="button" onClick={resetForm} className="px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50">Cancel</button>
                <button type="submit" className="px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg transition-all hover:scale-105">
                  {editId ? '✏️ Update Invoice' : '✅ Create Invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {isPaymentModalOpen && selectedBilling && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">💳 Record Payment</h2>
              <p className="text-sm text-gray-500 mt-1">
                <b className="text-blue-600">{selectedBilling.invoiceNumber}</b> — Due: <b className="text-red-600">Rs. {(selectedBilling.dueAmount || 0).toLocaleString()}</b>
              </p>
            </div>
            <form onSubmit={handleRecordPayment} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500">Amount (Rs.) *</label>
                <input type="number" required min="1" className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                  value={paymentData.amount} onChange={e => setPaymentData({ ...paymentData, amount: parseFloat(e.target.value) })} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500">Method</label>
                <select className="w-full p-3 rounded-xl border border-gray-200 text-sm"
                  value={paymentData.method} onChange={e => setPaymentData({ ...paymentData, method: e.target.value })}>
                  {['Cash', 'Card', 'Insurance', 'Bank Transfer', 'Online'].map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button type="button" onClick={() => setIsPaymentModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm">Cancel</button>
                <button type="submit" className="px-6 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-sm shadow-lg">✅ Record Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Billing;
