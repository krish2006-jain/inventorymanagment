import { useState, useEffect } from 'react';
import api from '../utils/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const Reports = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('monthly');

  useEffect(() => { fetchReport(); }, [period]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/reports/sales?period=${period}`);
      setData(res.data.data);
    } catch (error) {
      console.error('Failed to fetch report:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString('en-IN')}`;

  const COLORS = ['#7B6FA6', '#22C55E', '#3B82F6', '#F59E0B', '#EF4444', '#EC4899', '#06B6D4'];

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary rounded-full animate-spin"></div></div>;
  }

  const stats = data?.stats || {};
  const trend = data?.trend || [];
  const categoryBreakdown = data?.categoryBreakdown || [];
  const transactions = data?.transactions || [];

  return (
    <div className="space-y-5" style={{ animation: 'slideUp 0.3s ease' }}>
      {/* Category Filter / Period Tabs */}
      <div className="bg-white rounded-xl border border-primary-50 p-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-text-secondary">Period:</span>
          {['today', 'weekly', 'monthly', 'yearly'].map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                period === p ? 'bg-primary text-white' : 'bg-surface text-text-secondary hover:bg-surface-dark'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="stat-card"><h3 className="text-sm text-text-secondary">Total Revenue</h3><p className="text-2xl font-bold mt-1">{formatCurrency(stats.total_revenue)}</p></div>
        <div className="stat-card"><h3 className="text-sm text-text-secondary">Total Invoices</h3><p className="text-2xl font-bold mt-1">{stats.total_invoices || 0}</p></div>
        <div className="stat-card"><h3 className="text-sm text-text-secondary">Avg Bill Value</h3><p className="text-2xl font-bold mt-1">{formatCurrency(stats.avg_bill_value)}</p></div>
        <div className="stat-card"><h3 className="text-sm text-text-secondary">Returns</h3><p className="text-2xl font-bold mt-1 text-danger">{stats.returns || 0}</p></div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-5 gap-4">
        {/* Income Trends */}
        <div className="col-span-3 stat-card">
          <h3 className="text-base font-semibold text-text-primary mb-4">Income Trends</h3>
          <div className="h-[250px]">
            {trend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E0F0" vertical={false} />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 11 }}
                    tickFormatter={(val) => new Date(val).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: '1px solid #E5E0F0' }}
                    formatter={(value) => [formatCurrency(value), 'Revenue']}
                    labelFormatter={(label) => new Date(label).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' })}
                  />
                  <Line type="monotone" dataKey="revenue" stroke="#7B6FA6" strokeWidth={2.5} dot={{ fill: '#7B6FA6', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-text-secondary text-sm">No trend data available</div>
            )}
          </div>
        </div>

        {/* Sales by Category */}
        <div className="col-span-2 stat-card">
          <h3 className="text-base font-semibold text-text-primary mb-4">Sales by Category</h3>
          <div className="h-[250px]">
            {categoryBreakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryBreakdown}
                    cx="50%"
                    cy="45%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="total"
                    nameKey="category"
                    paddingAngle={3}
                  >
                    {categoryBreakdown.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Legend iconType="circle" iconSize={8}
                    formatter={(value) => <span className="text-xs text-text-secondary">{value || 'Uncategorized'}</span>} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-text-secondary text-sm">No category data</div>
            )}
          </div>
        </div>
      </div>

      {/* Transaction Log */}
      <div className="stat-card">
        <h3 className="text-base font-semibold text-text-primary mb-4">Transaction Log</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-text-secondary border-b border-primary-100">
                <th className="pb-2 font-medium">Invoice</th>
                <th className="pb-2 font-medium">Cashier</th>
                <th className="pb-2 font-medium">Items</th>
                <th className="pb-2 font-medium">Amount</th>
                <th className="pb-2 font-medium">Payment</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr><td colSpan="7" className="py-8 text-center text-text-secondary">No transactions in this period</td></tr>
              ) : transactions.map(tx => (
                <tr key={tx.id} className="border-b border-primary-50/50 hover:bg-surface-light transition-colors">
                  <td className="py-2.5 font-medium text-primary">{tx.invoice_no}</td>
                  <td className="py-2.5 text-text-secondary">{tx.cashier_name || '-'}</td>
                  <td className="py-2.5">{tx.item_count}</td>
                  <td className="py-2.5 font-medium">{formatCurrency(tx.total)}</td>
                  <td className="py-2.5 uppercase text-xs text-text-secondary">{tx.payment_method}</td>
                  <td className="py-2.5">
                    <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                      tx.status === 'paid' ? 'badge-success' : tx.status === 'returned' ? 'badge-danger' : 'badge-warning'
                    }`}>{tx.status}</span>
                  </td>
                  <td className="py-2.5 text-text-secondary">{new Date(tx.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="footer-text">Made With <span className="heart">❤️</span><br/>Copywrite © By Stockly 26</div>
    </div>
  );
};

export default Reports;
