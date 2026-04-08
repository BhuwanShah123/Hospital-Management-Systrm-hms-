import React, { useEffect, useState, useMemo } from 'react';
import api from '../api';
import { toast } from 'react-toastify';
import hospitalIcon from '../assets/hospital_icon.png';

const Services = () => {
  const [services, setServices] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '', cost: '' });
  const [editId, setEditId] = useState(null);
  const token = localStorage.getItem('token');
  const storedRole = localStorage.getItem('role');
  const role = storedRole === 'undefined' || !storedRole ? 'Admin' : storedRole;

  const fetchServices = async () => {
    try {
      const res = await api.get('/services');
      setServices(res.data);
    } catch (err) {
      toast.error('Failed to load services');
    }
  };

  useEffect(() => { fetchServices(); }, []);

  const filteredServices = useMemo(() => {
    return services.filter(s =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [services, searchQuery]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/services/${editId}`, formData);
        toast.success('Service updated');
      } else {
        await api.post('/services', formData);
        toast.success('Service added');
      }
      fetchServices();
      setIsModalOpen(false);
      setEditId(null);
      setFormData({ name: '', description: '', cost: '' });
    } catch (err) {
      toast.error('Operation failed');
    }
  };

  const handleEdit = (s) => {
    setFormData({ name: s.name, description: s.description, cost: s.cost });
    setEditId(s._id);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Retire this service?')) {
      try {
        await api.delete(`/services/${id}`);
        toast.success('Service removed');
        fetchServices();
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
                <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">{editId ? 'Adjust Service' : 'New Service '}</h2>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">New Service Operations</p>
              </div>
              <button onClick={() => { setIsModalOpen(false); setEditId(null); setFormData({ name: '', description: '', cost: '' }); }} className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 hover:text-red-500 transition-all">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Service Designation</label>
                <input
                  type="text"
                  placeholder="e.g. MRI Scanning"
                  required
                  className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Cost Allocation (Rs.)</label>
                <input
                  type="number"
                  placeholder="000.00"
                  required
                  className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 focus:ring-2 focus:ring-blue-500"
                  value={formData.cost}
                  onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Technical Scope & Mandate</label>
                <textarea
                  placeholder="Operational details..."
                  className="w-full bg-gray-50 border-gray-100 p-4 rounded-xl border font-bold text-gray-700 h-32 focus:ring-2 focus:ring-blue-500"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-blue-500/20 uppercase tracking-widest text-xs italic mt-4 transition-all hover:scale-[1.02]">
                {editId ? 'Apply Revisions' : 'Save New Service'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic flex items-center gap-3">
            <img src={hospitalIcon} alt="Hospital" className="w-12 h-12 object-contain" /> Hospital Services
          </h1>
          <p className="text-xs font-black text-gray-400 uppercase tracking-[0.5em]">Service Management</p>
        </div>
        {role === 'Admin' && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-black px-8 py-4 rounded-2xl shadow-xl shadow-blue-500/20 uppercase tracking-widest text-xs italic flex items-center gap-3 transition-all hover:scale-105"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg>
            New Service
          </button>
        )}
      </div>

      {/* Grid Visualization */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredServices.map((service) => (
          <div key={service._id} className="group bg-white rounded-[2.5rem] shadow-2xl p-10 border border-gray-100 hover:shadow-blue-500/10 transition-all duration-500 relative overflow-hidden flex flex-col hover:-translate-y-2 group cursor-default">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full -mr-16 -mt-16 group-hover:bg-blue-600 group-hover:scale-150 transition-all duration-700 opacity-20 group-hover:opacity-20"></div>

            <div className="flex justify-between items-start mb-10 relative z-10">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm overflow-hidden border border-gray-50 transition-transform group-hover:rotate-6 duration-500">
                <img src={hospitalIcon} alt="Service" className="w-12 h-12 object-contain" />
              </div>
              {role === 'Admin' && (
                <div className="flex gap-4 opacity-0 group-hover:opacity-100 transition-all">
                  <button onClick={() => handleEdit(service)} className="text-blue-600 hover:scale-125 transition-transform"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg></button>
                  <button onClick={() => handleDelete(service._id)} className="text-red-500 hover:scale-125 transition-transform"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></button>
                </div>
              )}
            </div>

            <h3 className="text-2xl font-black text-gray-900 tracking-tighter italic uppercase mb-2 relative z-10">{service.name}</h3>
            <p className="text-xs font-black text-gray-400 leading-relaxed italic mb-8 flex-1 relative z-10">
              {service.description || 'No operational scope defined for this service.'}
            </p>

            <div className="mt-auto pt-8 border-t border-gray-50 flex justify-between items-end relative z-10">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 italic">Service Cost</span>
                <span className="text-3xl font-black text-blue-900 tracking-tighter italic">Rs. {service.cost}</span>
              </div>
              <span className="text-[9px] font-mono font-bold text-gray-300">REF:{service._id.slice(-6).toUpperCase()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Services;