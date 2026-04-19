import { useState, useEffect } from 'react';
import api from '../utils/api';

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [showDrawer, setShowDrawer] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [form, setForm] = useState({ name: '', contact_person: '', email: '', phone: '', address: '', gstin: '' });

  useEffect(() => { fetchSuppliers(); }, []);

  const fetchSuppliers = async () => {
    try {
      const res = await api.get('/api/suppliers');
      setSuppliers(res.data.data);
    } catch (error) {
      console.error('Failed to fetch suppliers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingSupplier) {
        await api.put(`/api/suppliers/${editingSupplier.id}`, form);
      } else {
        await api.post('/api/suppliers', form);
      }
      setShowDrawer(false);
      resetForm();
      fetchSuppliers();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save supplier');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this supplier?')) return;
    try {
      await api.delete(`/api/suppliers/${id}`);
      fetchSuppliers();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete');
    }
  };

  const toggleActive = async (supplier) => {
    try {
      await api.put(`/api/suppliers/${supplier.id}`, { is_active: !supplier.is_active });
      fetchSuppliers();
    } catch (error) {
      alert('Failed to update status');
    }
  };

  const resetForm = () => {
    setEditingSupplier(null);
    setForm({ name: '', contact_person: '', email: '', phone: '', address: '', gstin: '' });
  };

  const filtered = suppliers
    .filter(s => s.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sortBy === 'name' ? a.name.localeCompare(b.name) : parseInt(b.product_count) - parseInt(a.product_count));

  const colors = ['#7B6FA6', '#3B82F6', '#22C55E', '#F59E0B', '#EF4444', '#EC4899', '#06B6D4', '#8B5CF6'];

  return (
    <div className="space-y-5" style={{ animation: 'slideUp 0.3s ease' }}>
      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <select className="input-field w-auto py-2.5">
          <option>Categories</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input-field w-auto py-2.5">
          <option value="name">Sort by name</option>
          <option value="products">Sort by products</option>
        </select>

        <div className="relative flex-1 max-w-xs">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search suppliers" className="input-field pl-8 py-2.5 text-sm" />
        </div>

        <div className="flex-1"></div>
        <button onClick={() => { resetForm(); setShowDrawer(true); }} className="btn-primary py-2.5">Add</button>
      </div>

      {/* Supplier Cards Grid */}
      <div className="grid grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-3 text-center py-12 text-text-secondary">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="col-span-3 text-center py-12 text-text-secondary">No suppliers found</div>
        ) : (
          <>
            {filtered.map((supplier, idx) => (
              <div key={supplier.id} className="stat-card group hover:shadow-lg transition-all duration-200 relative">
                <div className="flex items-start gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg font-bold shrink-0"
                    style={{ backgroundColor: colors[idx % colors.length] }}
                  >
                    {supplier.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-text-primary text-sm">{supplier.name}</h3>
                    {supplier.contact_person && (
                      <p className="text-xs text-text-secondary mt-0.5">{supplier.contact_person}</p>
                    )}
                    {supplier.email && <p className="text-xs text-text-light truncate">{supplier.email}</p>}
                    {supplier.phone && <p className="text-xs text-text-light">{supplier.phone}</p>}
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-3 text-xs">
                  <span className="text-text-secondary">{supplier.product_count || 0} products</span>
                  <span className={`px-2 py-0.5 rounded-full font-medium ${supplier.is_active ? 'badge-success' : 'badge-danger'}`}>
                    {supplier.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                {/* Hover Actions */}
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                  <button onClick={() => { setEditingSupplier(supplier); setForm({ name: supplier.name, contact_person: supplier.contact_person || '', email: supplier.email || '', phone: supplier.phone || '', address: supplier.address || '', gstin: supplier.gstin || '' }); setShowDrawer(true); }} className="p-1.5 rounded-md bg-white shadow-sm hover:bg-primary-50 text-primary">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  </button>
                  <button onClick={() => toggleActive(supplier)} className="p-1.5 rounded-md bg-white shadow-sm hover:bg-warning-light text-warning">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
                  </button>
                  <button onClick={() => handleDelete(supplier.id)} className="p-1.5 rounded-md bg-white shadow-sm hover:bg-danger-light text-danger">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  </button>
                </div>
              </div>
            ))}

            {/* Create Supplier Card */}
            <button
              onClick={() => { resetForm(); setShowDrawer(true); }}
              className="stat-card flex items-center justify-center flex-col gap-2 border-2 border-dashed border-primary-200 text-primary hover:bg-primary-50 transition-all min-h-[140px]"
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              <span className="text-sm font-semibold">Create a Supplier</span>
            </button>
          </>
        )}
      </div>

      {/* Top Seller Section */}
      <div className="stat-card">
        <h3 className="text-lg font-semibold text-text-primary text-center mb-4">Top best seller of this month</h3>
        <div className="text-center text-text-secondary text-sm py-4">
          Sales data from suppliers will appear here
        </div>
      </div>

      {/* Drawer */}
      {showDrawer && (
        <>
          <div className="modal-overlay" onClick={() => setShowDrawer(false)}></div>
          <div className="drawer w-[420px] p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">{editingSupplier ? 'Edit Supplier' : 'Add Supplier'}</h2>
              <button onClick={() => setShowDrawer(false)} className="p-2 hover:bg-surface rounded-lg">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="block text-sm font-medium mb-1">Name *</label><input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="input-field" required /></div>
              <div><label className="block text-sm font-medium mb-1">Contact Person</label><input value={form.contact_person} onChange={(e) => setForm({...form, contact_person: e.target.value})} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1">Email</label><input type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1">Phone</label><input value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1">Address</label><textarea value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} className="input-field" rows="2" /></div>
              <div><label className="block text-sm font-medium mb-1">GSTIN</label><input value={form.gstin} onChange={(e) => setForm({...form, gstin: e.target.value})} className="input-field" /></div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowDrawer(false)} className="btn-outline flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1">{editingSupplier ? 'Update' : 'Add Supplier'}</button>
              </div>
            </form>
          </div>
        </>
      )}

      <div className="footer-text">Made With <span className="heart">❤️</span><br/>Copywrite © By Stockly 26</div>
    </div>
  );
};

export default Suppliers;
