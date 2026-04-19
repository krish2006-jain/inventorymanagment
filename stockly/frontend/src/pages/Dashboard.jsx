import { useState, useEffect } from 'react';
import api from '../utils/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/api/reports/summary');
      setData(res.data.data);
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString('en-IN')}`;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  const weeklyData = data?.weeklySales?.map(d => ({
    day: d.day,
    total: parseFloat(d.total),
  })) || [];

  // Fill in all days if missing
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const fullWeekly = days.map(day => {
    const found = weeklyData.find(d => d.day === day);
    return { day, total: found ? found.total : 0 };
  });

  const todayChange = data?.yesterdaySales > 0
    ? (((data.todaySales - data.yesterdaySales) / data.yesterdaySales) * 100).toFixed(0)
    : 0;

  const peakDay = fullWeekly.reduce((max, d) => d.total > max.total ? d : max, { day: '-', total: 0 });

  return (
    <div className="space-y-6" style={{ animation: 'slideUp 0.3s ease' }}>
      {/* Stat Cards */}
      <div className="grid grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm text-text-secondary font-medium">Total Revenue</h3>
            <span className="text-text-light">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v12M16 10H8"/></svg>
            </span>
          </div>
          <p className="text-2xl font-bold text-text-primary">{formatCurrency(data?.totalRevenue)}</p>
          <span className="inline-block mt-2 text-xs px-3 py-1 rounded-full bg-success-light text-success-dark font-medium">
            +12% this month
          </span>
        </div>

        {/* Total Products */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm text-text-secondary font-medium">Total Products</h3>
            <span className="text-text-light">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
            </span>
          </div>
          <p className="text-2xl font-bold text-text-primary">{data?.totalProducts || 0}</p>
          <span className="inline-block mt-2 text-xs px-3 py-1 rounded-full bg-success-light text-success-dark font-medium">
            +{data?.newProductsThisWeek || 0} added this week
          </span>
        </div>

        {/* Low Stock Items */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm text-text-secondary font-medium">Low Stock Items</h3>
            <span className="text-text-light">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            </span>
          </div>
          <p className="text-2xl font-bold text-text-primary">{data?.lowStockCount || 0}</p>
          <span className="inline-block mt-2 text-xs px-3 py-1 rounded-full bg-warning-light text-warning-dark font-medium">
            Needs reorder
          </span>
        </div>

        {/* Today's Sales */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm text-text-secondary font-medium">Today's Sales</h3>
            <span className="text-text-light">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </span>
          </div>
          <p className="text-2xl font-bold text-text-primary">{formatCurrency(data?.todaySales)}</p>
          <span className={`inline-block mt-2 text-xs px-3 py-1 rounded-full font-medium ${
            todayChange >= 0 ? 'bg-success-light text-success-dark' : 'bg-danger-light text-danger-dark'
          }`}>
            {todayChange >= 0 ? '+' : ''}{todayChange}% vs yesterday
          </span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-5 gap-4">
        {/* Weekly Sales Chart */}
        <div className="col-span-3 stat-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-text-primary">Weekly Sales</h3>
            <a href="/reports" className="text-sm text-primary hover:underline">View Full Report</a>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fullWeekly} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E0F0" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: '1px solid #E5E0F0', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
                  formatter={(value) => [formatCurrency(value), 'Sales']}
                />
                <Bar dataKey="total" fill="#7B6FA6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-sm text-text-secondary mt-2">
            Peak: {peakDay.day} Total: {formatCurrency(peakDay.total)}
          </p>
        </div>

        {/* Low Stock Alerts */}
        <div className="col-span-2 stat-card">
          <h3 className="text-base font-semibold text-text-primary mb-4">Low Stock Alerts</h3>
          <div className="space-y-3 max-h-[260px] overflow-y-auto">
            {data?.lowStockProducts?.length > 0 ? data.lowStockProducts.map((product) => (
              <div key={product.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-light transition-colors">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">{product.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="stock-bar flex-1">
                      <div
                        className="stock-bar-fill"
                        style={{
                          width: `${Math.min((product.stock / product.alert_level) * 100, 100)}%`,
                          backgroundColor: product.stock === 0 ? '#EF4444' : product.stock <= product.alert_level / 2 ? '#F59E0B' : '#22C55E',
                        }}
                      />
                    </div>
                    <span className="text-xs text-text-secondary w-8 text-right">{product.stock}</span>
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${
                  product.stock === 0 ? 'badge-danger' : 'badge-warning'
                }`}>
                  {product.stock === 0 ? 'Critical' : 'Low'}
                </span>
              </div>
            )) : (
              <p className="text-sm text-text-secondary text-center py-8">No low stock alerts</p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-2 gap-4">
        {/* Recent Transactions */}
        <div className="stat-card">
          <h3 className="text-base font-semibold text-text-primary mb-4">Recents Transaction</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-text-secondary border-b border-primary-50">
                  <th className="pb-2 font-medium">Invoice</th>
                  <th className="pb-2 font-medium">Cashier</th>
                  <th className="pb-2 font-medium">Items</th>
                  <th className="pb-2 font-medium">Amount</th>
                  <th className="pb-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {data?.recentTransactions?.length > 0 ? data.recentTransactions.slice(0, 6).map((tx) => (
                  <tr key={tx.id} className="border-b border-primary-50/50 hover:bg-surface-light transition-colors">
                    <td className="py-2.5 font-medium text-primary">{tx.invoice_no}</td>
                    <td className="py-2.5 text-text-secondary">{tx.cashier_name || '-'}</td>
                    <td className="py-2.5 text-text-secondary">{tx.item_count}</td>
                    <td className="py-2.5 font-medium">{formatCurrency(tx.total)}</td>
                    <td className="py-2.5">
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                        tx.status === 'paid' ? 'badge-success' : tx.status === 'returned' ? 'badge-danger' : 'badge-warning'
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-text-secondary">No transactions yet</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Products */}
        <div className="stat-card">
          <h3 className="text-base font-semibold text-text-primary mb-4">Top products</h3>
          <div className="space-y-3">
            {data?.topProducts?.length > 0 ? data.topProducts.map((product, idx) => (
              <div key={idx} className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-light transition-colors">
                <span className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center text-sm font-bold text-primary">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">{product.name}</p>
                  <p className="text-xs text-text-secondary">{product.category_name || 'Uncategorized'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-primary">{formatCurrency(product.revenue)}</p>
                  <p className="text-xs text-text-secondary">{product.units_sold} sold</p>
                </div>
              </div>
            )) : (
              <p className="text-sm text-text-secondary text-center py-8">No sales data yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="footer-text">
        Made With <span className="heart">❤️</span><br />
        Copywrite © By Stockly 26
      </div>
    </div>
  );
};

export default Dashboard;
