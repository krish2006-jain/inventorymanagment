import { useState, useEffect } from 'react';
import api from '../utils/api';

const Purchases = () => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDrawer, setShowDrawer] = useState(false);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ supplier_id: '', notes: '', items: [{ product_id: '', qty: 1, cost_price: '' }] });

  useEffect(() => {
    fetchPurchases();
    fetchSuppliers();
    fetchProducts();
  }, [statusFilter]);

  const fetchPurchases = async () => {
    try {
      const params = statusFilter !== 'all' ? `?status=${statusFilter}` : '';
      const res = await api.get(`/api/purchases${params}`);
      setPurchases(res.data.data);
    } catch (error) {
      console.error('Failed to fetch purchases:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    try { const res = await api.get('/api/suppliers'); setSuppliers(res.data.data); } catch (e) {}
  };

  const fetchProducts = async () => {
    try { const res = await api.get('/api/products?limit=200'); setProducts(res.data.data); } catch (e) {}
  };

  const addItem = () => {
    setForm({ ...form, items: [...form.items, { product_id: '', qty: 1, cost_price: '' }] });
  };

  const removeItem = (idx) => {
    setForm({ ...form, items: form.items.filter((_, i) => i !== idx) });
  };

  const updateItem = (idx, field, value) => {
    const items = [...form.items];
    items[idx][field] = value;
    if (field === 'product_id') {
      const product = products.find(p => p.id === parseInt(value));
      if (product) items[idx].cost_price = product.cost_price;
    }
    setForm({ ...form, items });
  };

  const estimatedTotal = form.items.reduce((sum, item) => sum + (parseFloat(item.cost_price || 0) * parseInt(item.qty || 0)), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/purchases', {
        supplier_id: parseInt(form.supplier_id),
        notes: form.notes,
        items: form.items.filter(i => i.product_id).map(i => ({
          product_id: parseInt(i.product_id),
          qty: parseInt(i.qty),
          cost_price: parseFloat(i.cost_price),
        })),
      });
      setShowDrawer(false);
      setForm({ supplier_id: '', notes: '', items: [{ product_id: '', qty: 1, cost_price: '' }] });
      fetchPurchases();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create PO');
    }
  };

  const handleReceive = async (id) => {
    if (!confirm('Mark this purchase order as received? Stock will be updated.')) return;
    try {
      await api.put(`/api/purchases/${id}/receive`);
      fetchPurchases();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to receive');
    }
  };

  const statusColors = {
    pending: 'badge-warning',
    ordered: 'badge-info',
    received: 'badge-success',
    cancelled: 'badge-danger',
  };

  // Stats
  const totalSpending = purchases.filter(p => p.status === 'received').reduce((s, p) => s + parseFloat(p.total), 0);
  const activePOs = purchases.filter(p => ['pending', 'ordered'].includes(p.status)).length;
  const receivedToday = purchases.filter(p => p.status === 'received' && p.received_at && new Date(p.received_at).toDateString() === new Date().toDateString()).length;

  return (
    <div className="space-y-5" style={{ animation: 'slideUp 0.3s ease' }}>
      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="stat-card"><h3 className="text-sm text-text-secondary">Total Spending</h3><p className="text-2xl font-bold mt-1">₹{totalSpending.toLocaleString('en-IN')}</p></div>
        <div className="stat-card"><h3 className="text-sm text-text-secondary">Active POs</h3><p className="text-2xl font-bold mt-1">{activePOs}</p></div>
        <div className="stat-card"><h3 className="text-sm text-text-secondary">Received Today</h3><p className="text-2xl font-bold mt-1">{receivedToday}</p></div>
        <div className="stat-card cursor-pointer hover:border-primary transition-colors" onClick={() => setShowDrawer(true)}>
          <h3 className="text-sm text-text-secondary">Create New PO</h3>
          <p className="text-2xl font-bold mt-1 text-primary">+</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="flex gap-2">
          {['all', 'pending', 'ordered', 'received', 'cancelled'].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all capitalize ${
                statusFilter === status ? 'bg-primary text-white' : 'bg-white text-text-secondary hover:bg-surface border border-primary-50'
              }`}
            >
              {status === 'all' ? 'Status all' : status}
            </button>
          ))}
        </div>
        <div className="flex-1"></div>
        <button className="btn-outline text-sm py-2">Export CSV</button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-primary-50 overflow-hidden">
        <div className="table-header">
          <div className="grid grid-cols-[1fr_1.5fr_0.5fr_1fr_1fr_1fr_auto] gap-3 px-4 py-3 text-sm font-semibold">
            <span>PO Number</span>
            <span>Supplier</span>
            <span>Items</span>
            <span>Total</span>
            <span>Status</span>
            <span>Date</span>
            <span className="w-24 text-center">Actions</span>
          </div>
        </div>
        <div className="divide-y divide-primary-50/50">
          {loading ? (
            <div className="py-12 text-center text-text-secondary">Loading...</div>
          ) : purchases.length === 0 ? (
            <div className="py-12 text-center text-text-secondary">No purchase orders yet</div>
          ) : purchases.map(po => (
            <div key={po.id} className="grid grid-cols-[1fr_1.5fr_0.5fr_1fr_1fr_1fr_auto] gap-3 px-4 py-3 items-center hover:bg-surface-light transition-colors">
              <span className="text-sm font-semibold text-primary">{po.po_number}</span>
              <span className="text-sm text-text-secondary">{po.supplier_name || '-'}</span>
              <span className="text-sm text-text-secondary">{po.item_count || 0}</span>
              <span className="text-sm font-medium">₹{parseFloat(po.total).toLocaleString('en-IN')}</span>
              <span className={`text-[11px] font-bold px-2 py-1 rounded-full w-fit capitalize ${statusColors[po.status] || 'badge-info'}`}>{po.status}</span>
              <span className="text-sm text-text-secondary">{new Date(po.created_at).toLocaleDateString()}</span>
              <div className="w-24 flex justify-center gap-1">
                {(po.status === 'pending' || po.status === 'ordered') && (
                  <button onClick={() => handleReceive(po.id)} className="px-2 py-1 rounded-md text-xs font-medium bg-success-light text-success-dark hover:bg-success/20 transition-colors">
                    Receive
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create PO Drawer */}
      {showDrawer && (
        <>
          <div className="modal-overlay" onClick={() => setShowDrawer(false)}></div>
          <div className="drawer w-[500px] p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">Create Purchase Order</h2>
              <button onClick={() => setShowDrawer(false)} className="p-2 hover:bg-surface rounded-lg">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Supplier *</label>
                <select value={form.supplier_id} onChange={(e) => setForm({ ...form, supplier_id: e.target.value })} className="input-field" required>
                  <option value="">Select supplier</option>
                  {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium">Items *</label>
                  <button type="button" onClick={addItem} className="text-xs text-primary font-medium hover:underline">+ Add item</button>
                </div>
                {form.items.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-[2fr_1fr_1fr_auto] gap-2 mb-2">
                    <select value={item.product_id} onChange={(e) => updateItem(idx, 'product_id', e.target.value)} className="input-field text-sm py-2" required>
                      <option value="">Product</option>
                      {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <input type="number" value={item.qty} onChange={(e) => updateItem(idx, 'qty', e.target.value)} placeholder="Qty" className="input-field text-sm py-2" min="1" required />
                    <input type="number" step="0.01" value={item.cost_price} onChange={(e) => updateItem(idx, 'cost_price', e.target.value)} placeholder="Cost" className="input-field text-sm py-2" required />
                    {form.items.length > 1 && (
                      <button type="button" onClick={() => removeItem(idx)} className="p-2 text-danger hover:bg-danger-light rounded-md">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="bg-surface-light rounded-lg p-3">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">Estimated Total</span>
                  <span className="font-bold text-primary">₹{estimatedTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Notes</label>
                <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input-field" rows="2" />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowDrawer(false)} className="btn-outline flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1">Send Purchase Order</button>
              </div>
            </form>
          </div>
        </>
      )}

      <div className="footer-text">Made With <span className="heart">❤️</span><br/>Copywrite © By Stockly 26</div>
    </div>
  );
};

export default Purchases;
