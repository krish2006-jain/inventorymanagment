import { useState, useEffect } from 'react';
import api from '../utils/api';

const Sales = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [discount, setDiscount] = useState('0');
  const [customer, setCustomer] = useState('');
  const [loading, setLoading] = useState(true);
  const [showInvoice, setShowInvoice] = useState(false);
  const [invoice, setInvoice] = useState(null);
  const [numpadValue, setNumpadValue] = useState('');

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/api/products?limit=100');
      setProducts(res.data.data.filter(p => p.stock > 0));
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

  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()) || (p.barcode && p.barcode.includes(search));
    const matchCat = activeCategory === 'all' || p.category_id === parseInt(activeCategory);
    return matchSearch && matchCat;
  });

  const addToCart = (product) => {
    const existing = cart.find(item => item.product_id === product.id);
    if (existing) {
      if (existing.qty >= product.stock) {
        alert(`Only ${product.stock} in stock`);
        return;
      }
      setCart(cart.map(item =>
        item.product_id === product.id
          ? { ...item, qty: item.qty + 1, subtotal: (item.qty + 1) * parseFloat(item.unit_price) }
          : item
      ));
    } else {
      setCart([...cart, {
        product_id: product.id,
        name: product.name,
        unit_price: product.sell_price,
        qty: 1,
        subtotal: parseFloat(product.sell_price),
        maxStock: product.stock,
      }]);
    }
  };

  const updateQty = (productId, delta) => {
    setCart(cart.map(item => {
      if (item.product_id === productId) {
        const newQty = item.qty + delta;
        if (newQty <= 0) return null;
        if (newQty > item.maxStock) return item;
        return { ...item, qty: newQty, subtotal: newQty * parseFloat(item.unit_price) };
      }
      return item;
    }).filter(Boolean));
  };

  const removeItem = (productId) => {
    setCart(cart.filter(item => item.product_id !== productId));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const discountAmount = parseFloat(discount) || 0;
  const total = subtotal - discountAmount;

  const handleGenerateInvoice = async () => {
    if (cart.length === 0) {
      alert('Cart is empty');
      return;
    }
    try {
      const res = await api.post('/api/sales', {
        items: cart.map(item => ({ product_id: item.product_id, qty: item.qty })),
        discount: discountAmount,
        payment_method: paymentMethod,
        notes: customer ? `Customer: ${customer}` : null,
      });
      setInvoice(res.data.data);
      setShowInvoice(true);
      setCart([]);
      setDiscount('0');
      setCustomer('');
      fetchProducts();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create sale');
    }
  };

  const handleNumpad = (val) => {
    if (val === 'C') {
      setNumpadValue('');
    } else if (val === '.') {
      if (!numpadValue.includes('.')) setNumpadValue(numpadValue + '.');
    } else if (val === '+/-') {
      // Not needed for quantity
    } else {
      setNumpadValue(numpadValue + val);
    }
  };

  const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  return (
    <div className="flex gap-0 h-[calc(100vh-60px)] -m-6" style={{ animation: 'slideUp 0.3s ease' }}>
      {/* LEFT PANEL — Cart */}
      <div className="w-[320px] bg-white border-r border-primary-100 flex flex-col shrink-0">
        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-3">
          {cart.length === 0 ? (
            <div className="text-center text-text-secondary text-sm py-12">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto mb-3 text-text-light"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              Cart is empty<br/>Click products to add
            </div>
          ) : cart.map((item) => (
            <div key={item.product_id} className="flex items-center gap-2 p-2 mb-1 rounded-lg bg-surface-light border border-primary-50">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-text-primary truncate">{item.name}</p>
                <p className="text-[10px] text-text-secondary">{item.qty} Unit</p>
              </div>
              <p className="text-xs font-bold text-primary shrink-0">{formatCurrency(item.subtotal)}</p>
            </div>
          ))}
        </div>

        {/* Total */}
        <div className="px-3 py-2 border-t border-primary-100">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-text-secondary">Total</span>
            <span className="text-lg font-bold text-primary">{formatCurrency(total)}</span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="p-3 border-t border-primary-100 grid grid-cols-3 gap-2">
          <button onClick={handleGenerateInvoice} className="btn-primary text-xs py-2">Bill</button>
          <button className="btn-outline text-xs py-2">Split</button>
          <button className="btn-outline text-xs py-2">Order</button>
        </div>

        {/* Customer & Numpad */}
        <div className="p-3 border-t border-primary-100">
          <input
            type="text"
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
            placeholder="Customer"
            className="input-field text-sm py-2 mb-2"
          />
          <div className="grid grid-cols-4 gap-1.5">
            {['1','2','3','Qty','4','5','6','Del','7','8','9','Disc','+/-','0','.',''].map((key, i) => (
              <button
                key={i}
                onClick={() => {
                  if (key === 'Disc') setDiscount(numpadValue || '0');
                  else if (key === 'Del') setNumpadValue(numpadValue.slice(0, -1));
                  else if (key) handleNumpad(key);
                }}
                className={`h-9 rounded-md text-sm font-medium transition-colors ${
                  key === '' ? 'invisible' :
                  ['Qty','Del','Disc'].includes(key) ? 'bg-primary-50 text-primary hover:bg-primary-100' :
                  'bg-white border border-primary-100 text-text-primary hover:bg-surface-light'
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        {/* Payment */}
        <div className="p-3 border-t border-primary-100">
          <div className="flex gap-2 mb-2">
            {['cash', 'upi', 'card'].map(method => (
              <button
                key={method}
                onClick={() => setPaymentMethod(method)}
                className={`flex-1 py-2 rounded-lg text-xs font-medium uppercase transition-all ${
                  paymentMethod === method ? 'bg-primary text-white' : 'bg-surface text-text-secondary'
                }`}
              >
                {method}
              </button>
            ))}
          </div>
          <button onClick={handleGenerateInvoice} className="btn-primary w-full py-2.5 text-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
            Payment
          </button>
        </div>
      </div>

      {/* RIGHT PANEL — Products */}
      <div className="flex-1 flex flex-col bg-bg-page overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center gap-3 p-3 bg-white border-b border-primary-100">
          <div className="flex items-center gap-2 bg-surface rounded-lg px-3 py-1.5">
            <span className="text-sm font-medium text-text-primary">Main Floor</span>
            <button className="w-6 h-6 rounded bg-primary-100 text-primary text-xs font-bold flex items-center justify-center">+</button>
            <button className="w-6 h-6 rounded bg-primary-100 text-primary text-xs font-bold flex items-center justify-center">−</button>
          </div>
          <div className="flex-1"></div>
          <div className="text-sm text-text-secondary font-medium">StoreX87</div>
        </div>

        {/* Category tabs + Search */}
        <div className="flex items-center gap-3 p-3 bg-white border-b border-primary-50">
          <button
            onClick={() => setActiveCategory('all')}
            className={`p-2 rounded-lg transition-colors ${activeCategory === 'all' ? 'bg-primary text-white' : 'bg-surface text-text-secondary hover:bg-surface-dark'}`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
          </button>
          <div className="flex gap-2 overflow-x-auto flex-1">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(String(cat.id))}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  activeCategory === String(cat.id) ? 'bg-primary text-white' : 'bg-surface text-text-secondary hover:bg-surface-dark'
                }`}
              >
                {cat.icon} {cat.name}
              </button>
            ))}
          </div>
          <div className="relative">
            <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-light" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="input-field pl-8 py-1.5 w-40 text-sm"
            />
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto p-3">
          {loading ? (
            <div className="text-center py-12 text-text-secondary">Loading products...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-12 text-text-secondary">No products found</div>
          ) : (
            <div className="grid grid-cols-4 gap-3">
              {filteredProducts.map(product => (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className="bg-white rounded-xl border border-primary-50 p-3 text-left hover:shadow-md hover:border-primary-200 transition-all group"
                >
                  <div className="w-full aspect-square rounded-lg bg-surface-light flex items-center justify-center mb-2 overflow-hidden">
                    <span className="text-4xl group-hover:scale-110 transition-transform">
                      {product.category_name === 'Fruits and Vegetables' ? '🍎' :
                       product.category_name === 'Beverages' ? '🥤' :
                       product.category_name === 'Dairy' ? '🧈' :
                       product.category_name === 'Snacks' ? '🍿' : '📦'}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-text-primary truncate">{product.name}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-sm font-bold text-primary">₹{product.sell_price}</span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium ${
                      product.stock > product.alert_level ? 'badge-success' : 'badge-warning'
                    }`}>
                      {product.stock} left
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Invoice Modal */}
      {showInvoice && invoice && (
        <div className="modal-overlay" onClick={() => setShowInvoice(false)}>
          <div className="bg-white rounded-2xl w-[400px] max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()} style={{ animation: 'slideUp 0.3s ease' }}>
            <div className="p-6">
              {/* Invoice Header */}
              <div className="text-center mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-600 to-blue-700 flex items-center justify-center text-white font-bold text-lg mx-auto mb-2">S</div>
                <h2 className="text-lg font-bold text-primary">STOCKLY</h2>
                <p className="text-[10px] text-text-secondary uppercase">Inventory Management System</p>
              </div>

              <div className="border-t border-dashed border-primary-100 my-3"></div>

              <div className="flex justify-between text-xs text-text-secondary mb-3">
                <span>Invoice: {invoice.invoice_no}</span>
                <span>{new Date(invoice.created_at).toLocaleDateString()}</span>
              </div>
              <div className="text-xs text-text-secondary mb-3">
                Cashier: {invoice.cashier_name || '-'}
              </div>

              <div className="border-t border-dashed border-primary-100 my-3"></div>

              {/* Items */}
              <table className="w-full text-xs mb-3">
                <thead>
                  <tr className="text-text-secondary border-b border-primary-50">
                    <th className="text-left pb-1">Item</th>
                    <th className="text-center pb-1">Qty</th>
                    <th className="text-right pb-1">Price</th>
                    <th className="text-right pb-1">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items?.map((item, i) => (
                    <tr key={i} className="border-b border-primary-50/50">
                      <td className="py-1.5">{item.product_name}</td>
                      <td className="text-center">{item.qty}</td>
                      <td className="text-right">₹{item.unit_price}</td>
                      <td className="text-right font-medium">₹{item.subtotal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="border-t border-dashed border-primary-100 my-3"></div>

              {/* Totals */}
              <div className="space-y-1 text-sm">
                <div className="flex justify-between text-text-secondary">
                  <span>Subtotal</span>
                  <span>{formatCurrency(invoice.subtotal)}</span>
                </div>
                {parseFloat(invoice.discount) > 0 && (
                  <div className="flex justify-between text-danger">
                    <span>Discount</span>
                    <span>-{formatCurrency(invoice.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-primary pt-1 border-t border-primary-100">
                  <span>Total</span>
                  <span>{formatCurrency(invoice.total)}</span>
                </div>
              </div>

              <div className="text-center text-[10px] text-text-light mt-4">
                Payment: {invoice.payment_method?.toUpperCase()} | Status: {invoice.status?.toUpperCase()}
              </div>

              <div className="border-t border-dashed border-primary-100 my-3"></div>

              <p className="text-center text-xs text-text-secondary">Thank you for your purchase!</p>

              {/* Actions */}
              <div className="flex gap-2 mt-4">
                <button onClick={() => window.print()} className="btn-outline flex-1 text-sm py-2">
                  🖨️ Print
                </button>
                <button onClick={() => setShowInvoice(false)} className="btn-primary flex-1 text-sm py-2">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;
