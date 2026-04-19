import { useState, useEffect } from 'react';
import api from '../utils/api';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', icon: '📦', color_hex: '#7B6FA6' });

  const icons = ['📦', '🍎', '🥤', '🧴', '🔧', '💊', '🏠', '👕', '📱', '🎮', '🍞', '🥩', '🧹', '⚡', '🌿'];
  const colors = ['#7B6FA6', '#22C55E', '#3B82F6', '#F59E0B', '#EF4444', '#EC4899', '#8B5CF6', '#06B6D4', '#F97316'];

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/api/categories');
      setCategories(res.data.data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await api.put(`/api/categories/${editingCategory.id}`, form);
      } else {
        await api.post('/api/categories', form);
      }
      setShowModal(false);
      resetForm();
      fetchCategories();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save category');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this category?')) return;
    try {
      await api.delete(`/api/categories/${id}`);
      fetchCategories();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete');
    }
  };

  const resetForm = () => {
    setEditingCategory(null);
    setForm({ name: '', description: '', icon: '📦', color_hex: '#7B6FA6' });
  };

  const filtered = categories.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  const totalProducts = categories.reduce((sum, c) => sum + parseInt(c.product_count || 0), 0);
  const totalLowStock = categories.reduce((sum, c) => sum + parseInt(c.low_stock_count || 0), 0);
  const totalOutOfStock = categories.reduce((sum, c) => sum + parseInt(c.out_of_stock_count || 0), 0);

  return (
    <div className="space-y-5" style={{ animation: 'slideUp 0.3s ease' }}>
      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="stat-card"><h3 className="text-sm text-text-secondary">Total Categories</h3><p className="text-2xl font-bold mt-1">{categories.length}</p></div>
        <div className="stat-card"><h3 className="text-sm text-text-secondary">Total Products</h3><p className="text-2xl font-bold mt-1">{totalProducts}</p></div>
        <div className="stat-card"><h3 className="text-sm text-text-secondary">Low Stock</h3><p className="text-2xl font-bold mt-1 text-warning">{totalLowStock}</p></div>
        <div className="stat-card"><h3 className="text-sm text-text-secondary">Out of Stock</h3><p className="text-2xl font-bold mt-1 text-danger">{totalOutOfStock}</p></div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search categories" className="input-field pl-9 py-2.5" />
        </div>
        <div className="flex-1"></div>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary py-2.5">+ Add Category</button>
      </div>

      {/* Category Cards Grid */}
      <div className="grid grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-3 text-center py-12 text-text-secondary">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="col-span-3 text-center py-12 text-text-secondary">No categories found</div>
        ) : filtered.map((category) => (
          <div key={category.id} className="stat-card group relative hover:shadow-lg transition-all duration-200">
            <div className="flex items-start gap-3">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
                style={{ backgroundColor: `${category.color_hex || '#7B6FA6'}20` }}
              >
                {category.icon || '📦'}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-text-primary text-sm">{category.name}</h3>
                <p className="text-xs text-text-secondary mt-0.5 line-clamp-2">{category.description || 'No description'}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-4 text-xs">
              <span className="text-text-secondary">{category.product_count || 0} products</span>
              {parseInt(category.low_stock_count) > 0 && (
                <span className="badge-warning px-2 py-0.5 rounded-full">{category.low_stock_count} low</span>
              )}
              {parseInt(category.out_of_stock_count) > 0 && (
                <span className="badge-danger px-2 py-0.5 rounded-full">{category.out_of_stock_count} out</span>
              )}
            </div>
            {/* Progress bar */}
            <div className="stock-bar mt-3">
              <div
                className="stock-bar-fill"
                style={{
                  width: parseInt(category.product_count) > 0 ? `${Math.max(((parseInt(category.product_count) - parseInt(category.out_of_stock_count || 0)) / parseInt(category.product_count)) * 100, 5)}%` : '0%',
                  backgroundColor: category.color_hex || '#7B6FA6',
                }}
              />
            </div>
            {/* Hover Actions */}
            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
              <button onClick={() => { setEditingCategory(category); setForm({ name: category.name, description: category.description || '', icon: category.icon || '📦', color_hex: category.color_hex || '#7B6FA6' }); setShowModal(true); }} className="p-1.5 rounded-md bg-white shadow-sm hover:bg-primary-50 text-primary">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button onClick={() => handleDelete(category.id)} className="p-1.5 rounded-md bg-white shadow-sm hover:bg-danger-light text-danger">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-[440px] max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()} style={{ animation: 'slideUp 0.3s ease' }}>
            <h2 className="text-lg font-bold mb-4">{editingCategory ? 'Edit Category' : 'Add Category'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" rows="3" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Icon</label>
                <div className="flex flex-wrap gap-2">
                  {icons.map(icon => (
                    <button key={icon} type="button" onClick={() => setForm({ ...form, icon })}
                      className={`w-10 h-10 rounded-lg text-xl flex items-center justify-center border-2 transition-all ${form.icon === icon ? 'border-primary bg-primary-50' : 'border-primary-50 hover:border-primary-200'}`}
                    >{icon}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Color</label>
                <div className="flex flex-wrap gap-2">
                  {colors.map(color => (
                    <button key={color} type="button" onClick={() => setForm({ ...form, color_hex: color })}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${form.color_hex === color ? 'border-text-primary scale-110' : 'border-transparent'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1">{editingCategory ? 'Update' : 'Add Category'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="footer-text">Made With <span className="heart">❤️</span><br/>Copywrite © By Stockly 26</div>
    </div>
  );
};

export default Categories;
