import { useState, useEffect } from 'react';
import api from '../utils/api';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'cashier', phone: '' });

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/api/users');
      setUsers(res.data.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await api.put(`/api/users/${editingUser.id}`, payload);
      } else {
        await api.post('/api/auth/register', form);
      }
      setShowModal(false);
      resetForm();
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save user');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return;
    try {
      await api.delete(`/api/users/${id}`);
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete');
    }
  };

  const toggleActive = async (user) => {
    try {
      await api.put(`/api/users/${user.id}`, { is_active: !user.is_active });
      fetchUsers();
    } catch (error) {
      alert('Failed to update status');
    }
  };

  const resetForm = () => {
    setEditingUser(null);
    setForm({ name: '', email: '', password: '', role: 'cashier', phone: '' });
  };

  const getInitials = (name) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'U';

  const roleBadge = {
    owner: 'bg-purple-100 text-purple-700',
    stockmgr: 'bg-blue-100 text-blue-700',
    cashier: 'bg-green-100 text-green-700',
  };

  return (
    <div className="space-y-5" style={{ animation: 'slideUp 0.3s ease' }}>
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-text-primary">User Management</h2>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary py-2.5">+ Add User</button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-primary-50 overflow-hidden">
        <div className="table-header">
          <div className="grid grid-cols-[auto_2fr_2fr_1fr_1fr_1fr_auto] gap-3 px-4 py-3 text-sm font-semibold">
            <span className="w-10"></span>
            <span>Name</span>
            <span>Email</span>
            <span>Role</span>
            <span>Status</span>
            <span>Last Login</span>
            <span className="w-24 text-center">Actions</span>
          </div>
        </div>
        <div className="divide-y divide-primary-50/50">
          {loading ? (
            <div className="py-12 text-center text-text-secondary">Loading...</div>
          ) : users.length === 0 ? (
            <div className="py-12 text-center text-text-secondary">No users found</div>
          ) : users.map(user => (
            <div key={user.id} className="grid grid-cols-[auto_2fr_2fr_1fr_1fr_1fr_auto] gap-3 px-4 py-3 items-center hover:bg-surface-light transition-colors">
              <div className="w-10 h-10 rounded-full bg-primary-200 flex items-center justify-center text-primary text-sm font-bold">
                {getInitials(user.name)}
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">{user.name}</p>
                {user.phone && <p className="text-xs text-text-secondary">{user.phone}</p>}
              </div>
              <span className="text-sm text-text-secondary truncate">{user.email}</span>
              <span className={`text-[11px] font-bold px-2 py-1 rounded-full w-fit capitalize ${roleBadge[user.role] || 'badge-info'}`}>
                {user.role === 'stockmgr' ? 'Stock Mgr' : user.role}
              </span>
              <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full w-fit ${user.is_active ? 'badge-success' : 'badge-danger'}`}>
                {user.is_active ? 'Active' : 'Inactive'}
              </span>
              <span className="text-xs text-text-secondary">
                {user.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never'}
              </span>
              <div className="w-24 flex justify-center gap-1">
                <button onClick={() => { setEditingUser(user); setForm({ name: user.name, email: user.email, password: '', role: user.role, phone: user.phone || '' }); setShowModal(true); }} className="p-1.5 rounded-md hover:bg-primary-50 text-primary" title="Edit">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
                <button onClick={() => toggleActive(user)} className="p-1.5 rounded-md hover:bg-warning-light text-warning" title="Toggle Active">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
                </button>
                <button onClick={() => handleDelete(user.id)} className="p-1.5 rounded-md hover:bg-danger-light text-danger" title="Delete">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-[440px]" onClick={e => e.stopPropagation()} style={{ animation: 'slideUp 0.3s ease' }}>
            <h2 className="text-lg font-bold mb-4">{editingUser ? 'Edit User' : 'Add User'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="block text-sm font-medium mb-1">Name *</label><input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="input-field" required /></div>
              <div><label className="block text-sm font-medium mb-1">Email *</label><input type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} className="input-field" required /></div>
              <div><label className="block text-sm font-medium mb-1">{editingUser ? 'Password (leave blank to keep)' : 'Password *'}</label><input type="password" value={form.password} onChange={(e) => setForm({...form, password: e.target.value})} className="input-field" {...(!editingUser && { required: true })} /></div>
              <div><label className="block text-sm font-medium mb-1">Role *</label>
                <select value={form.role} onChange={(e) => setForm({...form, role: e.target.value})} className="input-field">
                  <option value="owner">Owner</option>
                  <option value="stockmgr">Stock Manager</option>
                  <option value="cashier">Cashier</option>
                </select>
              </div>
              <div><label className="block text-sm font-medium mb-1">Phone</label><input value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="input-field" /></div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1">{editingUser ? 'Update' : 'Add User'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="footer-text">Made With <span className="heart">❤️</span><br/>Copywrite © By Stockly 26</div>
    </div>
  );
};

export default Users;
