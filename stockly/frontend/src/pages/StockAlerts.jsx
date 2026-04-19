import { useState, useEffect } from 'react';
import api from '../utils/api';

const StockAlerts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => { fetchLowStock(); }, []);

  const fetchLowStock = async () => {
    try {
      const res = await api.get('/api/products/low-stock');
      setProducts(res.data.data);
    } catch (error) {
      console.error('Failed to fetch low stock:', error);
    } finally {
      setLoading(false);
    }
  };

  const filtered = products.filter(p => {
    if (filter === 'outofstock') return p.stock === 0;
    if (filter === 'critical') return p.stock > 0 && p.stock <= p.alert_level / 2;
    if (filter === 'low') return p.stock > p.alert_level / 2 && p.stock <= p.alert_level;
    return true;
  });

  const outOfStock = products.filter(p => p.stock === 0).length;
  const critical = products.filter(p => p.stock > 0 && p.stock <= p.alert_level / 2).length;
  const low = products.filter(p => p.stock > p.alert_level / 2 && p.stock <= p.alert_level).length;

  return (
    <div className="space-y-5" style={{ animation: 'slideUp 0.3s ease' }}>
      {/* Urgent Banner */}
      {outOfStock > 0 && (
        <div className="bg-danger/10 border border-danger/20 rounded-xl p-4 flex items-center gap-3">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <div>
            <h3 className="text-danger font-bold text-sm">Urgent: {outOfStock} items are out of stock!</h3>
            <p className="text-xs text-danger/70">These products need immediate reordering to avoid sales disruption.</p>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="stat-card border-l-4 border-l-danger"><h3 className="text-sm text-text-secondary">Out of Stock</h3><p className="text-2xl font-bold mt-1 text-danger">{outOfStock}</p></div>
        <div className="stat-card border-l-4 border-l-warning"><h3 className="text-sm text-text-secondary">Critical</h3><p className="text-2xl font-bold mt-1 text-warning">{critical}</p></div>
        <div className="stat-card border-l-4 border-l-info"><h3 className="text-sm text-text-secondary">Low Stock</h3><p className="text-2xl font-bold mt-1 text-info">{low}</p></div>
        <div className="stat-card border-l-4 border-l-primary"><h3 className="text-sm text-text-secondary">Total Alerts</h3><p className="text-2xl font-bold mt-1">{products.length}</p></div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {[
          { key: 'all', label: 'All', count: products.length },
          { key: 'outofstock', label: 'Out of Stock', count: outOfStock },
          { key: 'critical', label: 'Critical', count: critical },
          { key: 'low', label: 'Low Stock', count: low },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === tab.key ? 'bg-primary text-white' : 'bg-white text-text-secondary hover:bg-surface border border-primary-50'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-primary-50 overflow-hidden">
        <div className="table-header">
          <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] gap-3 px-4 py-3 text-sm font-semibold">
            <span>Product</span>
            <span>Category</span>
            <span>Supplier</span>
            <span>Stock</span>
            <span>Alert Level</span>
            <span>Severity</span>
          </div>
        </div>
        <div className="divide-y divide-primary-50/50">
          {loading ? (
            <div className="py-12 text-center text-text-secondary">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-text-secondary">No stock alerts</div>
          ) : filtered.map((product) => (
            <div key={product.id} className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] gap-3 px-4 py-3 items-center hover:bg-surface-light transition-colors">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center text-primary text-sm font-bold">{product.name.charAt(0)}</div>
                <div>
                  <p className="text-sm font-medium truncate">{product.name}</p>
                  <p className="text-xs text-text-secondary">{product.sku}</p>
                </div>
              </div>
              <span className="text-sm text-text-secondary">{product.category_name || '-'}</span>
              <span className="text-sm text-text-secondary">{product.supplier_name || '-'}</span>
              <div className="flex items-center gap-2">
                <div className="stock-bar flex-1 max-w-[50px]">
                  <div className="stock-bar-fill" style={{
                    width: `${Math.min((product.stock / Math.max(product.alert_level, 1)) * 100, 100)}%`,
                    backgroundColor: product.stock === 0 ? '#EF4444' : product.stock <= product.alert_level / 2 ? '#F59E0B' : '#3B82F6',
                  }} />
                </div>
                <span className="text-sm font-medium">{product.stock}</span>
              </div>
              <span className="text-sm text-text-secondary">{product.alert_level}</span>
              <span className={`text-[11px] font-bold px-2 py-1 rounded-full w-fit ${
                product.stock === 0 ? 'badge-danger' : product.stock <= product.alert_level / 2 ? 'badge-warning' : 'badge-info'
              }`}>
                {product.stock === 0 ? 'Out of Stock' : product.stock <= product.alert_level / 2 ? 'Critical' : 'Low'}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="footer-text">Made With <span className="heart">❤️</span><br/>Copywrite © By Stockly 26</div>
    </div>
  );
};

export default StockAlerts;
