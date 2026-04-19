import { useState, useEffect } from 'react';
import api from '../utils/api';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [showDrawer, setShowDrawer] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState({
    name: '', sku: '', barcode: '', category_id: '', supplier_id: '', unit: 'pcs',
    cost_price: '', sell_price: '', stock: '0', alert_level: '10', description: '',
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchSuppliers();
  }, [search, categoryFilter, statusFilter, pagination.page]);

  const fetchProducts = async () => {
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: 15,
        ...(search && { search }),
        ...(categoryFilter !== 'all' && { category: categoryFilter }),
        ...(statusFilter !== 'all' && { status: statusFilter }),
      });
      const res = await api.get(`/api/products?${params}`);
      setProducts(res.data.data);
      setPagination(res.data.pagination);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get('/api/categories');
      setCategories(res.data.data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const res = await api.get('/api/suppliers');
      setSuppliers(res.data.data);
    } catch (error) {
      console.error('Failed to fetch suppliers:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        category_id: form.category_id || null,
        supplier_id: form.supplier_id || null,
        cost_price: parseFloat(form.cost_price),
        sell_price: parseFloat(form.sell_price),
        stock: parseInt(form.stock),
        alert_level: parseInt(form.alert_level),
      };

      if (editingProduct) {
        await api.put(`/api/products/${editingProduct.id}`, payload);
      } else {
        await api.post('/api/products', payload);
      }
      setShowDrawer(false);
      resetForm();
      fetchProducts();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save product');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name, sku: product.sku, barcode: product.barcode || '',
      category_id: product.category_id || '', supplier_id: product.supplier_id || '',
      unit: product.unit || 'pcs', cost_price: product.cost_price, sell_price: product.sell_price,
      stock: product.stock, alert_level: product.alert_level, description: product.description || '',
    });
    setShowDrawer(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/api/products/${id}`);
      fetchProducts();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete product');
    }
  };

  const resetForm = () => {
    setEditingProduct(null);
    setForm({ name: '', sku: '', barcode: '', category_id: '', supplier_id: '', unit: 'pcs', cost_price: '', sell_price: '', stock: '0', alert_level: '10', description: '' });
  };

  const getStatusBadge = (product) => {
    if (product.stock === 0) return <span className="badge-danger text-[11px] font-medium px-2 py-0.5 rounded-full">Out of stock</span>;
    if (product.stock <= product.alert_level) return <span className="badge-warning text-[11px] font-medium px-2 py-0.5 rounded-full">Low stock</span>;
    return <span className="badge-success text-[11px] font-medium px-2 py-0.5 rounded-full">In stock</span>;
  };

  const getStockBarColor = (product) => {
    if (product.stock === 0) return '#EF4444';
    if (product.stock <= product.alert_level) return '#F59E0B';
    return '#22C55E';
  };

  // Stats
  const totalProducts = pagination.total;
  const inStock = products.filter(p => p.stock > p.alert_level).length;
  const lowStock = products.filter(p => p.stock > 0 && p.stock <= p.alert_level).length;
  const outOfStock = products.filter(p => p.stock === 0).length;

  return (
    <div className="space-y-5" style={{ animation: 'slideUp 0.3s ease' }}>
      {/* Toolbar */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
            placeholder="Search product"
            className="input-field pl-9 py-2.5"
          />
        </div>

        {/* Category Filter */}
        <select
          value={categoryFilter}
          onChange={(e) => { setCategoryFilter(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
          className="input-field w-auto py-2.5 pr-8"
        >
          <option value="all">All categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>

        {/* Stock Status */}
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
          className="input-field w-auto py-2.5 pr-8"
        >
          <option value="all">Stock status</option>
          <option value="instock">In Stock</option>
          <option value="lowstock">Low Stock</option>
          <option value="outofstock">Out of Stock</option>
        </select>

        <div className="flex-1"></div>

        {/* Add Product */}
        <button
          onClick={() => { resetForm(); setShowDrawer(true); }}
          className="btn-primary py-2.5"
        >
          + Add Product
        </button>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl border border-primary-50 overflow-hidden">
        <div className="table-header">
          <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_auto] gap-3 px-4 py-3 text-sm font-semibold">
            <span>Product details</span>
            <span>Sku</span>
            <span>Category</span>
            <span>Stock</span>
            <span>Price</span>
            <span>Status</span>
            <span className="w-20 text-center">Actions</span>
          </div>
        </div>
        <div className="divide-y divide-primary-50/50">
          {loading ? (
            <div className="py-12 text-center text-text-secondary">Loading products...</div>
          ) : products.length === 0 ? (
            <div className="py-12 text-center text-text-secondary">No products found</div>
          ) : products.map((product) => (
            <div key={product.id} className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_auto] gap-3 px-4 py-3 items-center hover:bg-surface-light transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-primary text-sm font-bold shrink-0">
                  {product.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">{product.name}</p>
                  <p className="text-xs text-text-secondary">SKU: {product.sku}</p>
                </div>
              </div>
              <span className="text-sm text-text-secondary">{product.sku}</span>
              <span className="text-sm text-text-secondary">{product.category_name || '-'}</span>
              <div className="flex items-center gap-2">
                <div className="stock-bar flex-1 max-w-[60px]">
                  <div
                    className="stock-bar-fill"
                    style={{
                      width: `${Math.min((product.stock / Math.max(product.alert_level * 3, 1)) * 100, 100)}%`,
                      backgroundColor: getStockBarColor(product),
                    }}
                  />
                </div>
                <span className="text-sm font-medium text-text-primary">{product.stock}</span>
              </div>
              <span className="text-sm font-medium text-text-primary">₹{product.sell_price}</span>
              <div>{getStatusBadge(product)}</div>
              <div className="flex items-center gap-1 w-20 justify-center">
                <button onClick={() => handleEdit(product)} className="p-1.5 rounded-md hover:bg-primary-50 transition-colors text-primary" title="Edit">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
                <button onClick={() => handleDelete(product.id)} className="p-1.5 rounded-md hover:bg-danger-light transition-colors text-danger" title="Delete">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="table-header flex items-center justify-between px-4 py-3 rounded-none rounded-b-xl">
          <span className="text-sm">
            Showing {((pagination.page - 1) * pagination.limit) + 1}-{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} products
          </span>
          <div className="flex gap-1">
            {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => (
              <button
                key={i + 1}
                onClick={() => setPagination(p => ({ ...p, page: i + 1 }))}
                className={`w-8 h-8 rounded-md text-sm transition-colors ${
                  pagination.page === i + 1 ? 'bg-white text-primary font-bold' : 'text-white/80 hover:bg-white/20'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Add/Edit Drawer */}
      {showDrawer && (
        <>
          <div className="modal-overlay" onClick={() => setShowDrawer(false)}></div>
          <div className="drawer w-[450px] p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-text-primary">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={() => setShowDrawer(false)} className="p-2 hover:bg-surface rounded-lg">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Product Name *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">SKU *</label>
                  <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Barcode</label>
                  <input value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} className="input-field" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="input-field">
                    <option value="">Select category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Unit</label>
                  <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="input-field">
                    {['pcs','kg','g','litre','ml','pack','bag'].map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Cost Price *</label>
                  <input type="number" step="0.01" value={form.cost_price} onChange={(e) => setForm({ ...form, cost_price: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Sell Price *</label>
                  <input type="number" step="0.01" value={form.sell_price} onChange={(e) => setForm({ ...form, sell_price: e.target.value })} className="input-field" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Opening Stock</label>
                  <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Low Stock Alert</label>
                  <input type="number" value={form.alert_level} onChange={(e) => setForm({ ...form, alert_level: e.target.value })} className="input-field" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Supplier</label>
                <select value={form.supplier_id} onChange={(e) => setForm({ ...form, supplier_id: e.target.value })} className="input-field">
                  <option value="">Select supplier</option>
                  {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" rows="3" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowDrawer(false)} className="btn-outline flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1">{editingProduct ? 'Update' : 'Add Product'}</button>
              </div>
            </form>
          </div>
        </>
      )}

      <div className="footer-text">Made With <span className="heart">❤️</span><br/>Copywrite © By Stockly 26</div>
    </div>
  );
};

export default Products;
